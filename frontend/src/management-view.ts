import { LitElement, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";

import "./design-system";
import { interfaceLanguage, translate, type TranslationKey, type UiLanguage } from "./i18n";
import { manageStyles } from "./manage-ui";
import {
  createNotificationTarget,
  createProfile,
  createTrack,
  deleteProfile,
  importProfile,
  deleteTrack,
  discoverNotificationTargets,
  integratePackUpdate,
  listPacks,
  listNotificationTargets,
  listProfileMembers,
  listShareTargets,
  listTracks,
  previewPackUpdate,
  previewTrackPlan,
  removeProfileMember,
  setTrackPlan,
  shareProfile,
  testNotificationTarget,
  updateNotificationTarget,
  updateProfile,
  updateTrack,
  type HomeAssistantLike,
  type LearningPlanInput,
  type LoadForecast,
  type NotificationTargetCandidate,
  type NotificationTargetSummary,
  type PackVersionDiff,
  type PackVersionRecord,
  type ProfileMember,
  type ProfileRole,
  type ShareTarget,
  type TrackRecord,
  type VisibleProfile,
} from "./protocol";
import { READING_AIDS, readingChoice } from "./reading-aid";
import { fillText, labelled } from "./session-ui";
import {
  CONTENT_TYPES,
  WEIGHT_LEVELS,
  changedWeights,
  isMainTrack,
  priorityFor,
  shownTypes,
  storedWeight,
  weightLevel,
  type ContentType,
  type WeightLevel,
} from "./tuning-model";

export type ManagementRoute = "profiles" | "tracks" | "packs" | "settings";
type SaveFeedback = "saved" | "error";

function asInt(value: FormDataEntryValue | null, fallback: number, min: number): number {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(parsed) && parsed >= min ? parsed : fallback;
}

function asOptionalInt(
  value: FormDataEntryValue | null,
  min: number,
): number | null {
  const raw = String(value ?? "").trim();
  if (raw === "") return null;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed >= min ? parsed : null;
}

function asFloat(
  value: FormDataEntryValue | null,
  fallback: number,
  min: number,
  max: number,
): number {
  const parsed = Number.parseFloat(String(value ?? ""));
  return Number.isFinite(parsed) && parsed >= min && parsed <= max ? parsed : fallback;
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string") return error;
  if (typeof error === "object" && error !== null) {
    const record = error as Record<string, unknown>;
    if (typeof record.message === "string" && record.message) return record.message;
    if (typeof record.code === "string" && record.code) return record.code;
    try {
      return JSON.stringify(record);
    } catch {
      return "Unknown error";
    }
  }
  return String(error);
}

/** Nothing at all, rather than an empty language, for a Track without direction. */
export function targetLanguage(
  value: FormDataEntryValue | null | undefined,
): { target_language?: string } {
  const language = String(value ?? "").trim();
  return language === "" ? {} : { target_language: language };
}

export function languageDisplayName(code: string, locale: UiLanguage): string {
  if (code === "ja-Latn") {
    return locale === "fr" ? "Japonais (rōmaji)" : "Japanese (romaji)";
  }
  try {
    const base = code.split("-", 1)[0] ?? code;
    const display = new Intl.DisplayNames([locale], { type: "language" }).of(base);
    return display ?? code;
  } catch {
    return code;
  }
}

function objectSetting(
  settings: Record<string, unknown> | undefined,
  key: string,
): Record<string, unknown> {
  const value = settings?.[key];
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};
}

export function canManageProfileRole(role: ProfileRole | undefined): boolean {
  return role === "owner";
}

export function canEditTrackRole(role: ProfileRole | undefined): boolean {
  return role === "owner" || role === "editor";
}

export class LockLearnManagementView extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property({ attribute: false }) profile?: VisibleProfile;
  @property({ attribute: false }) route: ManagementRoute = "profiles";

  @state() private tracks: TrackRecord[] = [];
  @state() private packs: PackVersionRecord[] = [];
  @state() private notificationTargets: NotificationTargetSummary[] = [];
  @state() private notificationCandidates: NotificationTargetCandidate[] = [];
  @state() private members: ProfileMember[] = [];
  @state() private shareTargets: ShareTarget[] = [];
  @state() private createTrackPackId = "";
  @state() private createTrackSource = "";
  @state() private forecasts: Record<string, LoadForecast | undefined> = {};
  @state() private forecastPlans: Record<string, LearningPlanInput | undefined> = {};
  @state() private packDiff?: PackVersionDiff;
  @state() private packDiffTrack = "";
  @state() private packDiffTarget = "";
  @state() private loading = false;
  @state() private errorMessage = "";
  @state() private notice = "";
  @state() private dirtyScopes = new Set<string>();
  @state() private formResetVersions: Record<string, number> = {};
  @state() private submittingScope?: string;
  @state() private saveFeedback: Record<string, SaveFeedback | undefined> = {};
  private loadGeneration = 0;

  static styles = manageStyles;

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (!changed.has("profile") && !changed.has("route")) return;
    const previous = changed.get("profile") as VisibleProfile | undefined;
    const otherProfile =
      changed.has("profile") && previous?.profile_id !== this.profile?.profile_id;
    if (!otherProfile && !changed.has("route")) return;
    this.notice = "";
    this.errorMessage = "";
    this.packDiff = undefined;
    if (!otherProfile) return;
    this.tracks = [];
    this.notificationTargets = [];
    this.notificationCandidates = [];
    this.members = [];
    this.shareTargets = [];
    this.forecasts = {};
    this.forecastPlans = {};
  }

  protected updated(changed: Map<PropertyKey, unknown>): void {
    if (changed.has("profile") || changed.has("route")) void this.load();
  }

  private locale(): UiLanguage {
    return interfaceLanguage(this.hass);
  }

  private t(key: TranslationKey, values: Record<string, string | number> = {}): string {
    return fillText(translate(this.locale(), key), values);
  }

  private roleName(role: string | undefined): string {
    if (role === "owner") return this.t("manage.roleOwner");
    return this.t(role === "editor" ? "manage.roleEditor" : "manage.roleViewer");
  }

  private presetName(preset: string | undefined): string {
    if (preset === "child") return this.t("manage.presetChild");
    if (preset === "intensive") return this.t("manage.presetIntensive");
    return this.t(preset === "custom" ? "manage.presetCustom" : "manage.presetStandard");
  }

  private statusName(status: string | undefined): string {
    if (status === "active") return this.t("manage.active");
    return this.t(status === "paused" ? "manage.paused" : "manage.archived");
  }

  private isOwner(): boolean {
    return canManageProfileRole(this.profile?.role);
  }

  private canEditTrack(): boolean {
    return canEditTrackRole(this.profile?.role);
  }

  private async load(): Promise<void> {
    const generation = ++this.loadGeneration;
    if (this.hass === undefined || this.profile === undefined) return;
    const hass = this.hass;
    const profileId = this.profile.profile_id;
    const settings = this.isOwner() && this.route === "settings";
    const people = this.isOwner() && this.route === "profiles";
    this.loading = true;
    this.errorMessage = "";
    try {
      const [tracks, packs, targets, candidates, members, shareTargets] = await Promise.all([
        listTracks(hass, profileId),
        listPacks(hass),
        this.canEditTrack() ? listNotificationTargets(hass, profileId) : [],
        settings ? discoverNotificationTargets(hass, profileId) : [],
        people ? listProfileMembers(hass, profileId) : [],
        people ? listShareTargets(hass, profileId) : [],
      ]);
      // A slower answer for another Profile must not replace this one.
      if (generation !== this.loadGeneration) return;
      this.tracks = tracks;
      this.packs = packs;
      this.notificationTargets = targets;
      this.notificationCandidates = candidates;
      this.members = members;
      this.shareTargets = shareTargets;
      if (!packs.some((item) => item.pack_version_id === this.createTrackPackId)) {
        this.createTrackPackId = packs[0]?.pack_version_id ?? "";
        this.createTrackSource = "";
      }
    } catch (error) {
      if (generation === this.loadGeneration) this.errorMessage = errorMessage(error);
    } finally {
      if (generation === this.loadGeneration) this.loading = false;
    }
  }

  private scopeKey(trackId: string, scope: "details" | "plan" | "danger"): string {
    return `${trackId}:${scope}`;
  }

  private profileSettingsScope(): string {
    return `settings:${this.profile?.profile_id ?? "none"}`;
  }

  private targetScope(targetId: string): string {
    return `target:${targetId}`;
  }

  private isScopeDirty(key: string): boolean {
    return this.dirtyScopes.has(key);
  }

  private clearSaveFeedback(key: string): void {
    if (this.saveFeedback[key] === undefined) return;
    const next = { ...this.saveFeedback };
    delete next[key];
    this.saveFeedback = next;
  }

  private markScopeDirty(key: string): void {
    this.clearSaveFeedback(key);
    if (this.dirtyScopes.has(key)) return;
    const next = new Set(this.dirtyScopes);
    next.add(key);
    this.dirtyScopes = next;
    this.emitDirtyState();
  }

  private clearScopeDirty(key: string): void {
    if (!this.dirtyScopes.has(key)) return;
    const next = new Set(this.dirtyScopes);
    next.delete(key);
    this.dirtyScopes = next;
    this.emitDirtyState();
  }

  private scopeFeedbackText(key: string): string {
    if (this.submittingScope === key) return this.t("form.saving");
    if (this.saveFeedback[key] === "error") return this.t("form.failed");
    if (this.isScopeDirty(key)) return this.t("form.dirty");
    if (this.saveFeedback[key] === "saved") return this.t("form.saved");
    return "";
  }

  private emitDirtyState(): void {
    this.dispatchEvent(
      new CustomEvent("locklearn-dirty-state-changed", {
        detail: { dirty: this.dirtyScopes.size > 0 },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private resetScope(key: string): void {
    this.formResetVersions = {
      ...this.formResetVersions,
      [key]: (this.formResetVersions[key] ?? 0) + 1,
    };
  }

  private cancelScope(key: string): void {
    this.resetScope(key);
    this.clearScopeDirty(key);
    this.clearSaveFeedback(key);
    this.requestUpdate();
  }

  private validateScope(form: HTMLFormElement): boolean {
    if (form.checkValidity()) return true;
    const invalid = form.querySelector<HTMLElement>(":invalid");
    const details = invalid?.closest("details");
    if (details instanceof HTMLDetailsElement) details.open = true;
    invalid?.focus();
    form.reportValidity();
    return false;
  }

  private async mutateScope(
    key: string,
    action: () => Promise<unknown>,
    message: string,
  ): Promise<void> {
    this.clearSaveFeedback(key);
    this.submittingScope = key;
    this.loading = true;
    this.errorMessage = "";
    try {
      await action();
      this.clearScopeDirty(key);
      this.saveFeedback = { ...this.saveFeedback, [key]: "saved" };
      await this.load();
      this.notice = message;
      this.dispatchEvent(new CustomEvent("locklearn-refresh", { bubbles: true, composed: true }));
    } catch (error) {
      this.saveFeedback = { ...this.saveFeedback, [key]: "error" };
      this.errorMessage = errorMessage(error);
    } finally {
      this.loading = false;
      this.submittingScope = undefined;
    }
  }

  private async saveTrackDetails(track: TrackRecord, form: HTMLFormElement): Promise<boolean> {
    if (this.hass === undefined || !this.validateScope(form)) return false;
    const data = new FormData(form);
    const scheduler = objectSetting(track.settings, "scheduler");
    const weights = track.content_weights ?? {};
    const selectedTargets = data.getAll("notificationTarget").map(String);
    const defaults = this.defaultReminderCounts();
    // A count left as it was keeps following the Profile instead of being frozen.
    const count = (name: "learning_count" | "quiz_count", field: string) => {
      const value = asInt(data.get(field), Number(scheduler[name] ?? defaults[name]), 0);
      return scheduler[name] === undefined && value === defaults[name] ? {} : { [name]: value };
    };
    const chosen: Partial<Record<ContentType, number>> = {};
    for (const type of CONTENT_TYPES) {
      const value = data.get(`weight-${type}`);
      if (value !== null) chosen[type] = asFloat(value, storedWeight(weights, type), 0, 100);
    }
    const contentWeights = changedWeights(weights, chosen);
    const key = this.scopeKey(track.track_id, "details");
    await this.mutateScope(
      key,
      () => updateTrack(this.hass!, track.track_id, {
        name: String(data.get("name") ?? track.name),
        source_language: String(data.get("source") ?? track.source_language ?? "").trim(),
        ...targetLanguage(data.get("target") ?? track.target_language),
        status: String(data.get("status") ?? track.status),
        priority: priorityFor(data.get("main") === "on", track.priority),
        ...(contentWeights === undefined ? {} : { content_weights: contentWeights }),
        scheduler_settings: {
          ...count("learning_count", "learningCount"),
          ...count("quiz_count", "quizCount"),
          ...(selectedTargets.length === 0 ? {} : { target_ids: selectedTargets }),
        },
      }),
      this.t("manage.saved"),
    );
    return !this.isScopeDirty(key);
  }

  private async savePlanScope(track: TrackRecord, form: HTMLFormElement): Promise<boolean> {
    if (this.hass === undefined || !this.validateScope(form)) return false;
    const key = this.scopeKey(track.track_id, "plan");
    const plan = this.planFrom(form);
    await this.mutateScope(
      key,
      () => setTrackPlan(this.hass!, track.track_id, plan),
      this.t("manage.saved"),
    );
    return !this.isScopeDirty(key);
  }

  private async saveProfileSettings(form: HTMLFormElement): Promise<boolean> {
    if (this.hass === undefined || this.profile === undefined || !this.validateScope(form)) return false;
    const key = this.profileSettingsScope();
    const data = new FormData(form);
    const settings = this.profile.settings ?? {};
    const scheduler = objectSetting(settings, "scheduler");
    await this.mutateScope(
      key,
      () => updateProfile(this.hass!, this.profile!.profile_id, {
        settings_patch: {
          session_length_cards: asInt(data.get("session"), 20, 1),
          max_new_per_day_cards: asInt(data.get("new"), 8, 0),
          daily_push_budget: asInt(data.get("push"), 6, 0),
          quiet_hours: {
            start: String(data.get("quietStart") ?? "22:00"),
            end: String(data.get("quietEnd") ?? "08:00"),
          },
          learning_preferences: {
            ...objectSetting(settings, "learning_preferences"),
            reading_aid: String(data.get("readingAid") ?? "auto"),
          },
          scheduler: {
            ...scheduler,
            active_windows: [{
              start: String(data.get("activeStart") ?? "08:00"),
              end: String(data.get("activeEnd") ?? "20:00"),
            }],
          },
        },
      }),
      this.t("manage.saved"),
    );
    return !this.isScopeDirty(key);
  }

  private async saveNotificationTarget(
    target: NotificationTargetSummary,
    form: HTMLFormElement,
  ): Promise<boolean> {
    if (this.hass === undefined || this.profile === undefined || !this.validateScope(form)) return false;
    const key = this.targetScope(target.target_id);
    const data = new FormData(form);
    await this.mutateScope(
      key,
      () => updateNotificationTarget(
        this.hass!,
        this.profile!.profile_id,
        target.target_id,
        {
          friendly_name: String(data.get("friendlyName") ?? "").trim(),
          shared_device: data.get("sharedDevice") === "on",
          lockscreen_visibility: String(
            data.get("lockscreenVisibility") ?? "private",
          ) as "public" | "private" | "secret",
          enabled: data.get("enabled") === "on",
          minimum_gap_seconds: asOptionalInt(data.get("minimumGap"), 0),
          maximum_notifications_per_hour: asOptionalInt(data.get("maxPerHour"), 1),
          daily_push_budget: asOptionalInt(data.get("targetBudget"), 0),
        },
      ),
      this.t("manage.notificationTargetUpdated"),
    );
    return !this.isScopeDirty(key);
  }

  async saveDirtyScopes(): Promise<boolean> {
    const keys = [...this.dirtyScopes];
    for (const key of keys) {
      const form = this.renderRoot.querySelector<HTMLFormElement>(
        `form[data-save-scope="${key}"]`,
      );
      if (form === null) return false;
      if (key.startsWith("settings:")) {
        if (!await this.saveProfileSettings(form)) return false;
        continue;
      }
      if (key.startsWith("target:")) {
        const targetId = key.slice("target:".length);
        const target = this.notificationTargets.find((item) => item.target_id === targetId);
        if (target === undefined || !await this.saveNotificationTarget(target, form)) return false;
        continue;
      }
      const split = key.lastIndexOf(":");
      if (split < 1) continue;
      const trackId = key.slice(0, split);
      const kind = key.slice(split + 1);
      const track = this.tracks.find((item) => item.track_id === trackId);
      if (track === undefined) return false;
      const saved =
        kind === "details"
          ? await this.saveTrackDetails(track, form)
          : kind === "plan"
            ? await this.savePlanScope(track, form)
            : false;
      if (!saved) return false;
    }
    return this.dirtyScopes.size === 0;
  }

  discardDirtyScopes(): void {
    for (const key of [...this.dirtyScopes]) {
      this.resetScope(key);
    }
    this.dirtyScopes = new Set();
    this.forecasts = {};
    this.forecastPlans = {};
    this.saveFeedback = {};
    this.emitDirtyState();
    this.requestUpdate();
  }

  private async mutate(action: () => Promise<unknown>, message: string): Promise<void> {
    this.loading = true;
    this.errorMessage = "";
    try {
      await action();
      await this.load();
      this.notice = message;
      this.dispatchEvent(new CustomEvent("locklearn-refresh", { bubbles: true, composed: true }));
    } catch (error) {
      this.errorMessage = errorMessage(error);
    } finally {
      this.loading = false;
    }
  }

  protected render() {
    if (this.profile === undefined) {
      return html`<section class="stack">
        <h1>${this.t("manage.profiles")}</h1>
        ${this.errorMessage ? html`<div class="error" role="alert">${this.errorMessage}</div>` : nothing}
        ${this.notice ? html`<div class="notice" role="status">${this.notice}</div>` : nothing}
        ${this.renderCreateProfile()}
      </section>`;
    }
    return html`
      <section class="stack">
        <h1>${this.routeTitle()}</h1>
        ${this.errorMessage ? html`<div class="error" role="alert">${this.errorMessage}</div>` : nothing}
        ${this.notice ? html`<div class="notice" role="status">${this.notice}</div>` : nothing}
        ${this.route === "profiles" ? this.renderProfiles()
          : this.route === "tracks" ? this.renderTracks()
          : this.route === "packs" ? this.renderPacks()
          : this.renderSettings()}
      </section>
    `;
  }

  private routeTitle(): string {
    if (this.route === "profiles") return this.t("manage.profiles");
    if (this.route === "tracks") return this.t("manage.tracks");
    if (this.route === "packs") return this.t("manage.packs");
    return this.t("manage.settings");
  }

  private renderProfiles() {
    return html`
      <div class="grid">
        <article class="card">
          <h2>${this.profile?.name}</h2>
          <p class="muted">
            ${this.roleName(this.profile?.role)} · ${this.presetName(this.profile?.preset)} ·
            ${this.statusName(this.profile?.status)}
          </p>
          ${this.isOwner() ? this.renderProfileForm() : html`<p class="muted">${this.t("manage.readOnly")}</p>`}
        </article>
        ${this.isOwner() ? this.renderSharing() : nothing}
      </div>
      ${this.renderCreateProfile()} ${this.renderImportProfile()}
    `;
  }

  private renderProfileForm() {
    return html`
      <form class="form-grid" @submit=${(event: SubmitEvent) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget as HTMLFormElement);
        if (this.hass === undefined || this.profile === undefined) return;
        void this.mutate(
          () => updateProfile(this.hass!, this.profile!.profile_id, {
            name: String(data.get("name") ?? "").trim(),
            timezone: String(data.get("timezone") ?? "").trim(),
            status: String(data.get("status") ?? "active") as "active" | "archived",
          }),
          this.t("manage.saved"),
        );
      }}>
        <label>${this.t("manage.name")}<input name="name" .value=${this.profile?.name ?? ""} required /></label>
        <label>${this.t("manage.timezone")}<input name="timezone" .value=${this.profile?.timezone ?? "UTC"} required /></label>
        <label>${this.t("manage.status")}
          <select name="status">
            <option value="active" ?selected=${this.profile?.status !== "archived"}>${this.t("manage.active")}</option>
            <option value="archived" ?selected=${this.profile?.status === "archived"}>${this.t("manage.archived")}</option>
          </select>
        </label>
        <div class="actions">
          <button class="primary" type="submit">${this.t("manage.save")}</button>
        </div>
      </form>
      <details>
        <summary>${this.t("manage.dangerZone")}</summary>
        <div class="section-body">
          <p class="muted">${this.t("manage.deleteProfileHelp")}</p>
          <div class="actions">
            <button type="button" @click=${() => this.archiveProfile()}>${this.t("manage.archiveProfile")}</button>
            <button class="danger" type="button" @click=${() => this.deleteProfilePermanently()}>${this.t("manage.deletePermanently")}</button>
          </div>
        </div>
      </details>
    `;
  }

  private renderSharing() {
    const memberIds = new Set(this.members.map((item) => item.ha_user_id));
    const targets = this.shareTargets.filter((item) => !memberIds.has(item.ha_user_id));
    const ownerCount = this.members.filter((item) => item.role === "owner").length;
    return html`
      <article class="card">
        <h2>${this.t("manage.sharing")}</h2>
        <p class="muted">${this.t("manage.sharingHelp")}</p>
        ${this.members.length === 0 ? html`<p>${this.t("manage.none")}</p>` : html`
          <ul class="rows">${this.members.map((member) => html`<li class="member">
            <span>${member.name}</span>
            <select
              aria-label=${`${this.t("manage.role")} · ${member.name}`}
              ?disabled=${member.role === "owner" && ownerCount === 1}
              @change=${(event: Event) => {
                const target = event.currentTarget;
                if (target instanceof HTMLSelectElement) {
                  void this.changeMemberRole(member.ha_user_id, target.value as ProfileRole);
                }
              }}
            >
              ${this.roleOptions(member.role)}
            </select>
            ${member.role === "owner" && ownerCount === 1 ? nothing : html`
              <button @click=${() => this.removeMember(member.ha_user_id)}>${this.t("manage.remove")}</button>`}
          </li>`)}</ul>`}
        ${targets.length === 0 ? nothing : html`
          <form class="form-grid" @submit=${(event: SubmitEvent) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget as HTMLFormElement);
            void this.addMember(
              String(data.get("user") ?? ""),
              String(data.get("role") ?? "viewer") as ProfileRole,
            );
          }}>
            <label>${this.t("manage.user")}<select name="user">
              ${targets.map((target) => html`<option value=${target.ha_user_id}>${target.name}</option>`)}
            </select></label>
            <label>${this.t("manage.role")}<select name="role">
              ${this.roleOptions("viewer")}
            </select></label>
            <div class="actions"><button type="submit">${this.t("manage.share")}</button></div>
          </form>`}
      </article>
    `;
  }

  private roleOptions(current: ProfileRole) {
    return (["viewer", "editor", "owner"] as const).map(
      (role) => html`<option value=${role} ?selected=${role === current}>${this.roleName(role)}</option>`,
    );
  }

  private async addMember(userId: string, role: ProfileRole): Promise<void> {
    if (!userId || this.hass === undefined || this.profile === undefined) return;
    await this.mutate(() => shareProfile(this.hass!, this.profile!.profile_id, userId, role), this.t("manage.saved"));
  }

  private async removeMember(userId: string): Promise<void> {
    if (this.hass === undefined || this.profile === undefined) return;
    if (!globalThis.confirm?.(this.t("manage.confirmRemoveMember"))) return;
    await this.mutate(() => removeProfileMember(this.hass!, this.profile!.profile_id, userId), this.t("manage.saved"));
  }

  private async changeMemberRole(userId: string, role: ProfileRole): Promise<void> {
    if (this.hass === undefined || this.profile === undefined) return;
    await this.mutate(
      () => shareProfile(this.hass!, this.profile!.profile_id, userId, role),
      this.t("manage.saved"),
    );
  }

  private async archiveProfile(): Promise<void> {
    if (this.hass === undefined || this.profile === undefined) return;
    if (!globalThis.confirm?.(this.t("manage.confirmArchiveProfile"))) return;
    await this.mutate(
      () => deleteProfile(this.hass!, this.profile!.profile_id, "archive"),
      this.t("manage.archivedNotice"),
    );
  }

  private async deleteProfilePermanently(): Promise<void> {
    if (this.hass === undefined || this.profile === undefined) return;
    const expected = `DELETE ${this.profile.profile_id}`;
    const confirmation = globalThis.prompt?.(
      `${this.t("manage.confirmDeletePermanently")} ${expected}`,
    );
    if (confirmation !== expected) return;
    await this.mutate(
      () => deleteProfile(
        this.hass!,
        this.profile!.profile_id,
        "delete_permanently",
        confirmation,
      ),
      this.t("manage.deleted"),
    );
  }

  /** Several files at once: each one becomes a new Profile. */
  private renderImportProfile() {
    if (this.hass?.fetchWithAuth === undefined) return nothing;
    return html`<article class="card">
      <details>
        <summary>${this.t("manage.importProfile")}</summary>
        <form class="section-body form-grid" @submit=${(event: SubmitEvent) => {
          event.preventDefault();
          const form = event.currentTarget as HTMLFormElement;
          const files = new FormData(form).getAll("archive").filter((file) => file instanceof File);
          void this.mutate(async () => {
            for (const file of files) await importProfile(this.hass!, file);
            form.reset();
          }, this.t("manage.imported"));
        }}>
          <p class="muted">${this.t("manage.importHelp")}</p>
          <label>${this.t("manage.importFiles")}
            <input name="archive" type="file" accept=".zip,application/zip" multiple required />
          </label>
          <div class="actions">
            <button class="primary" type="submit" ?disabled=${this.loading}>
              ${this.t("manage.importAction")}
            </button>
          </div>
        </form>
      </details>
    </article>`;
  }

  private renderCreateProfile() {
    const form = html`<form class="form-grid" @submit=${(event: SubmitEvent) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget as HTMLFormElement);
          if (this.hass === undefined) return;
          void this.mutate(
            () => createProfile(
              this.hass!,
              String(data.get("name") ?? "").trim(),
              String(data.get("preset") ?? "standard") as "child" | "standard" | "intensive" | "custom",
              String(data.get("timezone") ?? "UTC").trim(),
            ),
            this.t("manage.created"),
          );
        }}>
          <label>${this.t("manage.name")}<input name="name" required /></label>
          <label>${this.t("manage.preset")}<select name="preset">
            ${["standard", "child", "intensive", "custom"].map(
              (preset) => html`<option value=${preset}>${this.presetName(preset)}</option>`,
            )}
          </select></label>
          <label>${this.t("manage.timezone")}<input name="timezone" .value=${this.profile?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? "UTC"} required /></label>
          <div class="actions"><button class="primary" type="submit">${this.t("manage.create")}</button></div>
        </form>`;
    // The first Profile is the only thing to do: its form is open.
    return html`<article class="card">
      ${this.profile === undefined
        ? html`<h2>${this.t("manage.createProfile")}</h2>${form}`
        : html`<details>
            <summary>${this.t("manage.createProfile")}</summary>
            <div class="section-body">${form}</div>
          </details>`}
    </article>`;
  }

  private renderTracks() {
    return html`
      ${this.tracks.length === 0 ? html`<div class="card"><p>${this.t("manage.noTracks")}</p></div>` : html`
        <div class="grid">${this.tracks.map((track) => this.renderTrack(track))}</div>`}
      ${this.canEditTrack() ? this.renderCreateTrack() : html`<p class="notice">${this.t("manage.readOnly")}</p>`}
    `;
  }

  private packDirections(packVersionId: string) {
    return this.packs.find((pack) => pack.pack_version_id === packVersionId)?.directions ?? [];
  }

  /** A Pack without direction is studied in one of its languages. */
  private studyLanguages(packVersionId: string): string[] {
    return this.packs.find((pack) => pack.pack_version_id === packVersionId)?.languages ?? [];
  }

  private sourceLanguages(packVersionId: string): string[] {
    const languages = this.studyLanguages(packVersionId);
    if (languages.length > 0) return languages;
    return [...new Set(
      this.packDirections(packVersionId).map((direction) => direction.source_language),
    )].sort((left, right) => left.localeCompare(right));
  }

  private targetLanguages(packVersionId: string, sourceLanguage: string): string[] {
    return [...new Set(
      this.packDirections(packVersionId)
        .filter((direction) => direction.source_language === sourceLanguage)
        .map((direction) => direction.target_language),
    )].sort((left, right) => left.localeCompare(right));
  }

  private renderTrack(track: TrackRecord) {
    const scheduler = objectSetting(track.settings, "scheduler");
    const targetIds = Array.isArray(scheduler.target_ids)
      ? scheduler.target_ids.map(String)
      : [];
    const weights = track.content_weights ?? {};
    const detailsScope = this.scopeKey(track.track_id, "details");
    const oneLanguage = track.target_language === null;
    const languages = [track.source_language, track.target_language]
      .filter((code): code is string => code !== null)
      .map((code) => languageDisplayName(code, this.locale()))
      .join(" → ");
    const pack = this.packs.find((item) => item.pack_version_id === track.pack_version_id);
    return html`
      <article class="card">
        <div class="track-summary">
          <h2>${track.name}</h2>
          <p class="muted">
            ${languages} · ${this.statusName(track.status)}
            ${isMainTrack(track.priority) ? html` · ${this.t("manage.mainTrack")}` : nothing}
          </p>
          ${pack?.private ? this.renderPrivate() : nothing}
        </div>
        ${this.canEditTrack() ? html`
          ${keyed(`${detailsScope}:${this.formResetVersions[detailsScope] ?? 0}`, html`<form
            class="track-form"
            data-save-scope=${detailsScope}
            @input=${() => this.markScopeDirty(detailsScope)}
            @change=${() => this.markScopeDirty(detailsScope)}
            @submit=${(event: SubmitEvent) => {
              event.preventDefault();
              void this.saveTrackDetails(track, event.currentTarget as HTMLFormElement);
            }}>
            <div class="form-grid">
              <label>${this.t("manage.name")}<input name="name" .value=${track.name} /></label>
              <label>${this.t("manage.status")}
                <select name="status">
                  ${["active", "paused", "archived"].map(
                    (status) => html`<option value=${status} ?selected=${status === track.status}>${this.statusName(status)}</option>`,
                  )}
                </select>
              </label>
              <label>${this.t(oneLanguage ? "manage.studyLanguage" : "manage.sourceLanguage")}
                <select name="source" .value=${track.source_language ?? ""} required>
                  ${this.sourceLanguages(track.pack_version_id ?? "").map((language) => html`
                    <option value=${language} ?selected=${language === track.source_language}>${languageDisplayName(language, this.locale())}</option>
                  `)}
                </select>
              </label>
              ${oneLanguage ? nothing : html`<label>${this.t("manage.targetLanguage")}
                <select name="target" .value=${track.target_language ?? ""} required>
                  ${this.targetLanguages(
                    track.pack_version_id ?? "",
                    track.source_language ?? "",
                  ).map((language) => html`
                    <option value=${language} ?selected=${language === track.target_language}>${languageDisplayName(language, this.locale())}</option>
                  `)}
                </select>
              </label>`}
            </div>

            <details class="section-panel">
              <summary>${this.t("manage.advancedTrackSettings")}</summary>
              <div class="section-body">
                <label class="check-row">
                  <input name="main" type="checkbox" .checked=${isMainTrack(track.priority)} />
                  <span>${this.t("manage.mainTrack")}</span>
                </label>
                <p class="muted">${this.t("manage.mainTrackHelp")}</p>
                <h3>${this.t("manage.contentAmount")}</h3>
                <div class="form-grid">
                  ${shownTypes(weights, oneLanguage).map((type) => this.renderWeight(weights, type))}
                </div>
                <h3>${this.t("manage.reminders")}</h3>
                <p class="muted">${this.t("manage.remindersHelp")}</p>
                <div class="form-grid">
                  <label>${this.t("manage.learningNotifications")}<input name="learningCount" type="number" min="0" .value=${String(scheduler.learning_count ?? this.defaultReminderCounts().learning_count)} /></label>
                  <label>${this.t("manage.quizNotifications")}<input name="quizCount" type="number" min="0" .value=${String(scheduler.quiz_count ?? this.defaultReminderCounts().quiz_count)} /></label>
                  <label>${this.t("manage.notificationTargets")}
                    <select name="notificationTarget" multiple size=${Math.min(4, Math.max(2, this.notificationTargets.length))}>
                      ${this.notificationTargets.map((target) => html`
                        <option value=${target.target_id} ?selected=${targetIds.includes(target.target_id)}>
                          ${target.friendly_name} · ${target.platform}
                        </option>`)}
                    </select>
                    <span class="meta">${this.notificationTargets.length === 0
                      ? this.t("manage.noNotificationTargets")
                      : this.t("manage.notificationTargetsHelp")}</span>
                  </label>
                </div>
              </div>
            </details>

            <p class="scope-state ${this.saveFeedback[detailsScope] === "error" ? "is-error" : ""}" role="status">${this.scopeFeedbackText(detailsScope)}</p>
            <div class="scope-actions ${this.isScopeDirty(detailsScope) ? "is-dirty" : ""}">
              <button
                class="primary"
                type="submit"
                ?disabled=${!this.isScopeDirty(detailsScope) || this.submittingScope === detailsScope}
              >
                ${this.submittingScope === detailsScope ? this.t("form.saving") : this.t("form.save")}
              </button>
              <button
                type="button"
                ?disabled=${!this.isScopeDirty(detailsScope) || this.submittingScope === detailsScope}
                @click=${() => this.cancelScope(detailsScope)}
              >
                ${this.t("form.cancel")}
              </button>
            </div>
          </form>`)}

          <details class="section-panel">
            <summary>${this.t("manage.plan")}</summary>
            <div class="section-body">${this.renderPlan(track)}</div>
          </details>

          <details class="section-panel">
            <summary>${this.t("manage.deleteSection")}</summary>
            <div class="section-body">
              <p class="muted">${this.t("manage.deleteTrackHelp")}</p>
              <button class="danger" type="button" @click=${() => this.removeTrack(track.track_id, track.name)}>
                ${this.t("manage.deleteTrack")}
              </button>
              <p class="meta">${labelled(this.t("manage.packVersion"), this.locale())} ${track.pack_version_id ?? "—"}</p>
            </div>
          </details>
        ` : nothing}
      </article>
    `;
  }

  private renderWeight(weights: Record<string, number>, type: ContentType) {
    const value = storedWeight(weights, type);
    const current = weightLevel(value);
    const labels: Record<WeightLevel, TranslationKey> = {
      never: "manage.weightNever",
      less: "manage.weightLess",
      normal: "manage.weightNormal",
      more: "manage.weightMore",
    };
    return html`<label
      >${this.t(`manage.type.${type}`)}
      <select name=${`weight-${type}`}>
        ${(Object.keys(WEIGHT_LEVELS) as WeightLevel[]).map(
          (level) => html`<option value=${WEIGHT_LEVELS[level]} ?selected=${level === current}>
            ${this.t(labels[level])}
          </option>`,
        )}
        ${current === null
          ? html`<option value=${value} selected>
              ${this.t("manage.weightCustom", {
                n: new Intl.NumberFormat(this.locale()).format(value),
              })}
            </option>`
          : nothing}
      </select>
    </label>`;
  }

  private renderCreateTrack() {
    const selectedPackId = this.createTrackPackId || this.packs[0]?.pack_version_id || "";
    const sources = this.sourceLanguages(selectedPackId);
    const selectedSource = sources.includes(this.createTrackSource)
      ? this.createTrackSource
      : sources[0] ?? "";
    const oneLanguage = this.studyLanguages(selectedPackId).length > 0;
    const targets = this.targetLanguages(selectedPackId, selectedSource);
    return html`
      <article class="card">
        <h2>${this.t("manage.createTrack")}</h2>
        ${this.packs.length === 0 ? html`<p>${this.t("manage.noPacks")}</p>` : html`
          <form class="form-grid" @submit=${(event: SubmitEvent) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget as HTMLFormElement);
            if (this.hass === undefined || this.profile === undefined) return;
            void this.mutate(() => createTrack(this.hass!, {
              profile_id: this.profile!.profile_id,
              name: String(data.get("name") ?? "").trim(),
              pack_version_id: String(data.get("pack") ?? ""),
              source_language: String(data.get("source") ?? "").trim(),
              ...targetLanguage(data.get("target")),
              priority: priorityFor(false, 1),
            }), this.t("manage.created"));
          }}>
            <label>${this.t("manage.name")}<input name="name" required /></label>
            <label>${this.t("manage.pack")}
              <select
                name="pack"
                .value=${selectedPackId}
                @change=${(event: Event) => {
                  const target = event.currentTarget;
                  if (!(target instanceof HTMLSelectElement)) return;
                  this.createTrackPackId = target.value;
                  this.createTrackSource = "";
                }}
              >
                ${this.packs.map((pack) => html`
                  <option value=${pack.pack_version_id} ?selected=${pack.pack_version_id === selectedPackId}>${pack.name} · ${pack.version}</option>
                `)}
              </select>
            </label>
            ${sources.length === 0 ? html`
              <p class="warning">${this.t("manage.noPackDirections")}</p>
            ` : html`
              <label>${this.t(oneLanguage ? "manage.studyLanguage" : "manage.sourceLanguage")}
                <select
                  name="source"
                  .value=${selectedSource}
                  required
                  @change=${(event: Event) => {
                    const target = event.currentTarget;
                    if (target instanceof HTMLSelectElement) {
                      this.createTrackSource = target.value;
                    }
                  }}
                >
                  ${sources.map((language) => html`
                    <option value=${language} ?selected=${language === selectedSource}>${languageDisplayName(language, this.locale())}</option>
                  `)}
                </select>
              </label>
              ${oneLanguage ? nothing : html`<label>${this.t("manage.targetLanguage")}
                <select name="target" required>
                  ${targets.map((language) => html`
                    <option value=${language}>${languageDisplayName(language, this.locale())}</option>
                  `)}
                </select>
              </label>`}
            `}
            <div class="actions">
              <button class="primary" type="submit" ?disabled=${sources.length === 0 || (!oneLanguage && targets.length === 0)}>
                ${this.t("manage.create")}
              </button>
            </div>
          </form>`}
      </article>
    `;
  }

  private async removeTrack(trackId: string, trackName: string): Promise<void> {
    if (this.hass === undefined) return;
    if (!globalThis.confirm?.(`${this.t("manage.confirmDeleteTrack")} "${trackName}"?`)) return;
    await this.mutate(() => deleteTrack(this.hass!, trackId), this.t("manage.trackDeleted"));
  }

  /** Reminder counts of a Track that has none of its own (ADR-0062). */
  private defaultReminderCounts(): { learning_count: number; quiz_count: number } {
    const scheduler = objectSetting(this.profile?.settings, "scheduler");
    return {
      learning_count: Number(scheduler.default_learning_count ?? 0),
      quiz_count: Number(scheduler.default_quiz_count ?? 0),
    };
  }

  private planFrom(form: HTMLFormElement): LearningPlanInput {
    const data = new FormData(form);
    return {
      max_new_per_day_cards: asInt(data.get("new"), 0, 0),
      max_reviews_per_day_cards: asInt(data.get("reviews"), 50, 1),
      max_notification_new_teasers: asInt(data.get("teasers"), 2, 0),
      target_date: String(data.get("date") ?? "").trim() || null,
      target_coverage: asFloat(data.get("coverage"), 1, .01, 1),
      target_retention: asFloat(data.get("retention"), .9, .01, 1),
    };
  }

  private renderPlan(track: TrackRecord) {
    const raw = objectSetting(track.settings, "learning_plan");
    const planScope = this.scopeKey(track.track_id, "plan");
    const profileNew = Number(this.profile?.settings?.max_new_per_day_cards ?? 8);
    const forecast = this.forecasts[track.track_id];
    return html`
      <div class="stack">
        <p class="muted">${this.t("manage.planHelp")}</p>
        ${keyed(`${planScope}:${this.formResetVersions[planScope] ?? 0}`, html`<form
          class="stack"
          data-save-scope=${planScope}
          @input=${() => this.markScopeDirty(planScope)}
          @change=${() => this.markScopeDirty(planScope)}
          @submit=${(event: SubmitEvent) => {
          event.preventDefault();
          if (this.hass === undefined) return;
          const form = event.currentTarget as HTMLFormElement;
          if (!this.validateScope(form)) return;
          const plan = this.planFrom(form);
          this.loading = true;
          this.errorMessage = "";
          void previewTrackPlan(this.hass, track.track_id, plan)
            .then((nextForecast) => {
              this.forecasts = { ...this.forecasts, [track.track_id]: nextForecast };
              this.forecastPlans = { ...this.forecastPlans, [track.track_id]: plan };
            })
            .catch((error: unknown) => {
              this.forecasts = { ...this.forecasts, [track.track_id]: undefined };
              this.errorMessage = `${this.t("manage.previewFailed")} ${errorMessage(error)}`;
            })
            .finally(() => { this.loading = false; });
        }}>
          <strong>${this.t("manage.basicPlan")}</strong>
          <div class="form-grid">
            <label>
              ${this.t("manage.newPerDay")}
              <input name="new" type="number" min="0" .value=${String(raw.max_new_per_day_cards ?? profileNew)} />
              <span class="meta">${this.t("manage.newPerDayHelp")}</span>
            </label>
            <label>
              ${this.t("manage.reviewsPerDay")}
              <input name="reviews" type="number" min="1" .value=${String(raw.max_reviews_per_day_cards ?? 50)} />
              <span class="meta">${this.t("manage.reviewsPerDayHelp")}</span>
            </label>
            <label>
              ${this.t("manage.targetDate")}
              <input name="date" type="date" .value=${String(raw.target_date ?? "")} />
              <span class="meta">${this.t("manage.targetDateHelp")}</span>
            </label>
          </div>
          <details class="section-panel">
            <summary>${this.t("manage.advancedPlan")}</summary>
            <div class="section-body form-grid">
              <label>
                ${this.t("manage.notificationTeasers")}
                <input name="teasers" type="number" min="0" .value=${String(raw.max_notification_new_teasers ?? Math.min(2, profileNew))} />
                <span class="meta">${this.t("manage.notificationTeasersHelp")}</span>
              </label>
              <label>
                ${this.t("manage.coverage")}
                <input name="coverage" type="number" min=".01" max="1" step=".01" .value=${String(raw.target_coverage ?? 1)} />
                <span class="meta">${this.t("manage.coverageHelp")}</span>
              </label>
            </div>
            <!-- Kept as stored, not shown: nothing uses it yet (ADR-0062). -->
            <input name="retention" type="hidden" .value=${String(raw.target_retention ?? .9)} />
          </details>
          <p class="muted">${this.t("manage.planPreviewHelp")}</p>
          <div class="actions"><button type="submit">${this.t("manage.preview")}</button></div>
          <p class="scope-state ${this.saveFeedback[planScope] === "error" ? "is-error" : ""}" role="status">${this.scopeFeedbackText(planScope)}</p>
          <div class="scope-actions ${this.isScopeDirty(planScope) ? "is-dirty" : ""}">
            <button
              class="primary"
              type="button"
              @click=${(event: Event) => {
                const form = (event.currentTarget as HTMLElement).closest("form");
                if (form instanceof HTMLFormElement) void this.savePlanScope(track, form);
              }}
              ?disabled=${!this.isScopeDirty(planScope) || this.submittingScope === planScope}
            >
              ${this.submittingScope === planScope ? this.t("form.saving") : this.t("form.save")}
            </button>
            <button
              type="button"
              ?disabled=${!this.isScopeDirty(planScope) || this.submittingScope === planScope}
              @click=${() => {
                this.forecasts = { ...this.forecasts, [track.track_id]: undefined };
                this.forecastPlans = { ...this.forecastPlans, [track.track_id]: undefined };
                this.cancelScope(planScope);
              }}
            >
              ${this.t("form.cancel")}
            </button>
          </div>
        </form>`)}
        ${forecast === undefined ? nothing : this.renderForecast(track, forecast)}
      </div>
    `;
  }

  private forecastWarning(item: string): string {
    if (item === "target_date_requires_more_new_cards_than_daily_quota") {
      return this.t("manage.warningTargetDate");
    }
    if (item === "review_load_exceeds_quota_in_3_weeks") {
      return this.t("manage.warningReviews3Weeks");
    }
    if (item === "review_load_exceeds_quota_in_3_months") {
      return this.t("manage.warningReviews3Months");
    }
    if (item === "current_due_backlog_exceeds_review_quota") {
      return this.t("manage.warningDueBacklog");
    }
    return item;
  }

  private renderForecast(track: TrackRecord, forecast: LoadForecast) {
    const invalidZeroSnapshot = forecast.selected_cards === 0;
    return html`
      <div class=${forecast.warnings.length > 0 || invalidZeroSnapshot ? "warning" : "notice"}>
        <strong>${this.t("manage.forecast")}</strong>
        ${invalidZeroSnapshot ? html`<p>${this.t("manage.forecastZeroWarning")}</p>` : nothing}
        <h3>${this.t("manage.forecastCurrent")}</h3>
        <dl>
          <dt>${this.t("manage.selectedCards")}</dt><dd>${forecast.selected_cards}</dd>
          <dt>${this.t("manage.introducedCards")}</dt><dd>${forecast.introduced_cards}</dd>
          <dt>${this.t("manage.targetCards")}</dt><dd>${forecast.target_cards}</dd>
          <dt>${this.t("manage.cardsRemaining")}</dt><dd>${forecast.remaining_target_cards}</dd>
          <dt>${this.t("manage.dueNow")}</dt><dd>${forecast.due_now}</dd>
          <dt>${this.t("manage.requiredNew")}</dt><dd>${forecast.required_new_per_day}</dd>
          <dt>${this.t("manage.plannedNew")}</dt><dd>${forecast.planned_new_per_day}</dd>
        </dl>
        <h3>${this.t("manage.forecast")}</h3>
        <dl>
          <dt>${this.t("manage.reviews3Weeks")}</dt><dd>${forecast.reviews_per_day_in_3_weeks}</dd>
          <dt>${this.t("manage.reviews3Months")}</dt><dd>${forecast.reviews_per_day_in_3_months}</dd>
          <dt>${this.t("manage.notifications3Weeks")}</dt><dd>${forecast.notification_deliverable_in_3_weeks}</dd>
          <dt>${this.t("manage.notifications3Months")}</dt><dd>${forecast.notification_deliverable_in_3_months}</dd>
          <dt>${this.t("manage.sessionLoad3Weeks")}</dt><dd>${forecast.active_session_cards_in_3_weeks}</dd>
          <dt>${this.t("manage.sessionLoad3Months")}</dt><dd>${forecast.active_session_cards_in_3_months}</dd>
        </dl>
        <details class="section-panel">
          <summary>${this.t("manage.forecastMethod")}</summary>
          <div class="section-body"><p class="muted">${this.t("manage.forecastMethodHelp")}</p></div>
        </details>
        ${forecast.warnings.length === 0 ? nothing : html`<ul>${forecast.warnings.map((item) => html`<li>${this.forecastWarning(item)}</li>`)}</ul>`}
        <div class="actions">
          <button class="primary" @click=${() => this.applyPlan(track)} ?disabled=${invalidZeroSnapshot}>
            ${this.t("manage.applyPlan")}
          </button>
        </div>
      </div>
    `;
  }

  private async applyPlan(track: TrackRecord): Promise<void> {
    const plan = this.forecastPlans[track.track_id];
    if (this.hass === undefined || plan === undefined) return;
    const planScope = this.scopeKey(track.track_id, "plan");
    await this.mutateScope(
      planScope,
      () => setTrackPlan(this.hass!, track.track_id, plan),
      this.t("manage.saved"),
    );
  }

  private number(value: number): string {
    return new Intl.NumberFormat(this.locale()).format(value);
  }

  private renderPrivate() {
    return html`<p><ll-chip>${this.t("manage.privatePack")}</ll-chip></p>`;
  }

  private renderPacks() {
    return html`
      <div class="grid">${this.packs.map((pack) => html`
        <article class="card">
          <h2>${pack.name}</h2>
          ${pack.private ? this.renderPrivate() : nothing}
          <p class="muted">${this.t("manage.packSize", {
            version: pack.version,
            items: this.number(pack.total_items),
            cards: this.number(pack.total_cards),
          })}</p>
        </article>`)}</div>
      ${this.canEditTrack() ? this.renderPackUpdates() : nothing}
    `;
  }

  private renderPackUpdates() {
    const candidates = this.tracks.flatMap((track) => {
      const current = this.packs.find((pack) => pack.pack_version_id === track.pack_version_id);
      if (current === undefined) return [];
      return this.packs
        .filter((pack) => pack.pack_id === current.pack_id && pack.pack_version_id !== current.pack_version_id)
        .map((pack) => ({ track, current, pack }));
    });
    return html`
      <article class="card">
        <h2>${this.t("manage.packUpdates")}</h2>
        ${candidates.length === 0 ? html`<p>${this.t("manage.noPackUpdates")}</p>` : html`
          <ul class="rows">${candidates.map(({ track, current, pack }) => html`<li>
            <p>${labelled(track.name, this.locale())} ${pack.name}, ${current.version} → ${pack.version}</p>
            <button @click=${() => this.previewUpdate(track, pack)}>${this.t("manage.preview")}</button>
          </li>`)}</ul>`}
        ${this.packDiff === undefined ? nothing : html`
          <div class="notice">
            <strong>${this.t("manage.packDiff")}</strong>
            <p>${this.t("manage.packDiffCounts", {
              added: this.packDiff.added_learning_item_ids.length,
              removed: this.packDiff.removed_learning_item_ids.length,
              changed: this.packDiff.changed_learning_item_ids.length,
            })}</p>
            <button class="primary" @click=${() => this.applyPackUpdate()}>${this.t("manage.integrate")}</button>
          </div>`}
      </article>
    `;
  }

  private async previewUpdate(track: TrackRecord, pack: PackVersionRecord): Promise<void> {
    if (this.hass === undefined) return;
    this.loading = true;
    try {
      this.packDiff = await previewPackUpdate(this.hass, track.track_id, pack.pack_version_id);
      this.packDiffTrack = track.track_id;
      this.packDiffTarget = pack.pack_version_id;
    } catch (error) {
      this.errorMessage = errorMessage(error);
    } finally {
      this.loading = false;
    }
  }

  private async applyPackUpdate(): Promise<void> {
    if (this.hass === undefined || !this.packDiffTrack || !this.packDiffTarget) return;
    const trackId = this.packDiffTrack;
    const targetId = this.packDiffTarget;
    await this.mutate(
      () => integratePackUpdate(this.hass!, trackId, targetId),
      this.t("manage.packIntegrated"),
    );
    if (this.errorMessage === "") {
      this.packDiff = undefined;
      this.packDiffTrack = "";
      this.packDiffTarget = "";
    }
  }

  private renderNotificationTargets() {
    const available = this.notificationCandidates.filter(
      (candidate) => candidate.configured_target_id === null,
    );
    return html`
      <article class="card">
        <h2>${this.t("manage.notificationTargetSettings")}</h2>
        <p class="muted">${this.t("manage.notificationTargetSettingsHelp")}</p>

        <div>
          <div>
            ${available.length === 0 ? html`
              <p class="muted">${this.t("manage.noAvailableNotificationDevices")}</p>
            ` : html`
              <form class="form-grid" @submit=${(event: SubmitEvent) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget as HTMLFormElement);
                const deviceId = String(data.get("device") ?? "");
                if (!deviceId || this.hass === undefined || this.profile === undefined) return;
                void this.mutate(
                  () => createNotificationTarget(this.hass!, this.profile!.profile_id, deviceId),
                  this.t("manage.notificationTargetCreated"),
                );
              }}>
                <label>${this.t("manage.availableNotificationDevice")}
                  <select name="device" required>
                    ${available.map((candidate) => html`
                      <option value=${candidate.device_registry_id}>
                        ${candidate.friendly_name} · ${candidate.platform}
                        ${candidate.route_available ? "" : ` · ${this.t("manage.routeUnavailable")}`}
                      </option>
                    `)}
                  </select>
                </label>
                <div class="actions">
                  <button class="primary" type="submit">${this.t("manage.addNotificationTarget")}</button>
                </div>
              </form>
            `}
          </div>
        </div>

        ${this.notificationTargets.length === 0 ? html`
          <p>${this.t("manage.noNotificationTargets")}</p>
        ` : html`
          <div class="target-grid">
            ${this.notificationTargets.map((target) => {
              const targetScope = this.targetScope(target.target_id);
              return keyed(`${targetScope}:${this.formResetVersions[targetScope] ?? 0}`, html`
              <form
                class="target-card"
                data-save-scope=${targetScope}
                @input=${() => this.markScopeDirty(targetScope)}
                @change=${() => this.markScopeDirty(targetScope)}
                @submit=${(event: SubmitEvent) => {
                  event.preventDefault();
                  void this.saveNotificationTarget(target, event.currentTarget as HTMLFormElement);
                }}>
                <div class="target-header">
                  <h3>${target.friendly_name}</h3>
                  <span class="meta">${target.platform} · ${target.enabled ? this.t("manage.deviceOn") : this.t("manage.deviceOff")}</span>
                </div>

                <div class="form-grid">
                  <label>${this.t("manage.name")}
                    <input name="friendlyName" .value=${target.friendly_name} required />
                  </label>
                  <label class="check-row">
                    <input name="enabled" type="checkbox" .checked=${target.enabled} />
                    ${this.t("manage.targetEnabled")}
                  </label>
                  <label class="check-row">
                    <input name="sharedDevice" type="checkbox" .checked=${target.shared_device} />
                    ${this.t("manage.sharedDevice")}
                  </label>
                </div>

                <details class="section-panel">
                  <summary>${this.t("manage.advancedTargetSettings")}</summary>
                  <div class="section-body">
                    <div class="form-grid">
                      <label>${this.t("manage.lockscreenVisibility")}
                        <select name="lockscreenVisibility">
                          ${([
                            ["public", "manage.lockscreenPublic"],
                            ["private", "manage.lockscreenPrivate"],
                            ["secret", "manage.lockscreenSecret"],
                          ] as const).map(
                            ([value, label]) => html`<option value=${value} ?selected=${value === target.lockscreen_visibility}>${this.t(label)}</option>`,
                          )}
                        </select>
                      </label>
                      <label>${this.t("manage.minimumGapSeconds")}
                        <input name="minimumGap" type="number" min="0" .value=${target.minimum_gap_seconds === null ? "" : String(target.minimum_gap_seconds)} />
                      </label>
                      <label>${this.t("manage.maximumPerHour")}
                        <input name="maxPerHour" type="number" min="1" .value=${target.maximum_notifications_per_hour === null ? "" : String(target.maximum_notifications_per_hour)} />
                      </label>
                      <label>${this.t("manage.targetPushBudget")}
                        <input name="targetBudget" type="number" min="0" .value=${target.daily_push_budget === null ? "" : String(target.daily_push_budget)} />
                      </label>
                    </div>
                  </div>
                </details>

                <p class="scope-state ${this.saveFeedback[targetScope] === "error" ? "is-error" : ""}" role="status">${this.scopeFeedbackText(targetScope)}</p>
                <div class="scope-actions ${this.isScopeDirty(targetScope) ? "is-dirty" : ""}">
                  <button
                    class="primary"
                    type="submit"
                    ?disabled=${!this.isScopeDirty(targetScope) || this.submittingScope === targetScope}
                  >
                    ${this.submittingScope === targetScope ? this.t("form.saving") : this.t("form.save")}
                  </button>
                  <button
                    type="button"
                    ?disabled=${!this.isScopeDirty(targetScope) || this.submittingScope === targetScope}
                    @click=${() => this.cancelScope(targetScope)}
                  >
                    ${this.t("form.cancel")}
                  </button>
                </div>
                <div class="actions">
                  <button
                    type="button"
                    @click=${() => {
                      if (this.hass === undefined || this.profile === undefined) return;
                      void this.mutate(
                        () => testNotificationTarget(
                          this.hass!,
                          this.profile!.profile_id,
                          target.target_id,
                        ),
                        this.t("manage.notificationTestSent"),
                      );
                    }}
                  >
                    ${this.t("manage.testNotification")}
                  </button>
                </div>
              </form>`);
            })}
          </div>
        `}
      </article>
    `;
  }

  /** The shell opens it, so that unsaved changes stay protected. */
  private openLearning(): void {
    this.dispatchEvent(
      new CustomEvent("locklearn-open-learning", { bubbles: true, composed: true }),
    );
  }

  private renderSettings() {
    if (!this.isOwner()) return html`<p class="notice">${this.t("manage.readOnly")}</p>`;
    const settings = this.profile?.settings ?? {};
    const quiet = objectSetting(settings, "quiet_hours");
    const scheduler = objectSetting(settings, "scheduler");
    const windows = Array.isArray(scheduler.active_windows)
      ? scheduler.active_windows
      : [];
    const firstWindow = typeof windows[0] === "object" && windows[0] !== null
      ? windows[0] as Record<string, unknown>
      : {};
    const settingsScope = this.profileSettingsScope();
    return html`
      <article class="card">
        <h2>${this.t("nav.learning")}</h2>
        <p class="muted">${this.t("manage.learningHelp")}</p>
        <div class="actions">
          <button type="button" @click=${() => this.openLearning()}>${this.t("manage.openLearning")}</button>
        </div>
      </article>
      <article class="card">
        <h2>${this.t("manage.profileSettings")}</h2>
        <p class="muted">${this.t("manage.settingsHelp")}</p>
        ${keyed(`${settingsScope}:${this.formResetVersions[settingsScope] ?? 0}`, html`<form
          class="form-grid"
          data-save-scope=${settingsScope}
          @input=${() => this.markScopeDirty(settingsScope)}
          @change=${() => this.markScopeDirty(settingsScope)}
          @submit=${(event: SubmitEvent) => {
            event.preventDefault();
            void this.saveProfileSettings(event.currentTarget as HTMLFormElement);
          }}>
          <label>${this.t("manage.sessionLength")}<input name="session" type="number" min="1" .value=${String(settings.session_length_cards ?? 20)} /></label>
          <label>${this.t("manage.newPerDay")}<input name="new" type="number" min="0" .value=${String(settings.max_new_per_day_cards ?? 8)} /></label>
          <label>${this.t("manage.pushBudget")}<input name="push" type="number" min="0" .value=${String(settings.daily_push_budget ?? 6)} /></label>
          <label>${this.t("manage.readingAid")}<select name="readingAid">
            ${READING_AIDS.map((aid) => html`<option value=${aid} ?selected=${aid === readingChoice(settings)}>${this.t(`manage.readingAid.${aid}`)}</option>`)}
          </select></label>
          <p class="muted">${this.t("manage.readingAidHelp")}</p>
          <div class="form-grid hours">
          <label>${this.t("manage.quietStart")}<input name="quietStart" type="time" .value=${String(quiet.start ?? "22:00")} /></label>
          <label>${this.t("manage.quietEnd")}<input name="quietEnd" type="time" .value=${String(quiet.end ?? "08:00")} /></label>
          <label>${this.t("manage.activeStart")}<input name="activeStart" type="time" .value=${String(firstWindow.start ?? "08:00")} /></label>
          <label>${this.t("manage.activeEnd")}<input name="activeEnd" type="time" .value=${String(firstWindow.end ?? "20:00")} /></label>
          </div>
          <p class="scope-state ${this.saveFeedback[settingsScope] === "error" ? "is-error" : ""}" role="status">${this.scopeFeedbackText(settingsScope)}</p>
          <div class="scope-actions ${this.isScopeDirty(settingsScope) ? "is-dirty" : ""}">
            <button
              class="primary"
              type="submit"
              ?disabled=${!this.isScopeDirty(settingsScope) || this.submittingScope === settingsScope}
            >
              ${this.submittingScope === settingsScope ? this.t("form.saving") : this.t("form.save")}
            </button>
            <button
              type="button"
              ?disabled=${!this.isScopeDirty(settingsScope) || this.submittingScope === settingsScope}
              @click=${() => this.cancelScope(settingsScope)}
            >
              ${this.t("form.cancel")}
            </button>
          </div>
        </form>`)}
      </article>
      ${this.renderNotificationTargets()}
    `;
  }
}

if (globalThis.customElements !== undefined && customElements.get("locklearn-management-view") === undefined) {
  customElements.define("locklearn-management-view", LockLearnManagementView);
}

declare global {
  interface HTMLElementTagNameMap {
    "locklearn-management-view": LockLearnManagementView;
  }
}
