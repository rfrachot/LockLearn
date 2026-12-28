import { LitElement, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import { interfaceLanguage, translate, type TranslationKey, type UiLanguage } from "./i18n";
import { manageStyles } from "./manage-ui";
import { labelled } from "./session-ui";
import {
  installDataset,
  listDatasetAttributions,
  listBundledSources,
  listDatasets,
  type BundledSourceRecord,
  refreshDatasets,
  type DatasetAttributionRecord,
  type DatasetStatusRecord,
  type HomeAssistantLike,
} from "./protocol";

export function safeExternalUrl(value: string | null): string | null {
  if (value === null) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

export function formatDatasetBytes(value: number): string {
  if (value < 1024) return `${value} B`;
  const units = ["KiB", "MiB", "GiB"];
  let amount = value / 1024;
  let index = 0;
  while (amount >= 1024 && index < units.length - 1) {
    amount /= 1024;
    index += 1;
  }
  return `${amount.toFixed(amount >= 10 ? 1 : 2)} ${units[index]}`;
}

const STATE_LABELS: Record<DatasetStatusRecord["state"], TranslationKey> = {
  error: "datasets.stateError",
  update_available: "datasets.stateUpdate",
  installed: "datasets.stateInstalled",
  available: "datasets.stateAvailable",
  unknown: "datasets.stateUnknown",
};

export class LockLearnDatasetView extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property({ type: Boolean }) admin = false;

  @state() private datasets: DatasetStatusRecord[] = [];
  @state() private loading = false;
  @state() private errorMessage = "";
  @state() private notice = "";
  @state() private bundled: BundledSourceRecord[] = [];
  @state() private attributionPages: Record<
    string,
    { items: DatasetAttributionRecord[]; cursor: string | null; expanded: boolean; loading: boolean }
  > = {};

  static styles = manageStyles;

  protected updated(changed: Map<PropertyKey, unknown>): void {
    // Home Assistant replaces `hass` at every state change: only its arrival matters.
    if (changed.has("hass") && changed.get("hass") === undefined) void this.load();
  }

  private locale(): UiLanguage {
    return interfaceLanguage(this.hass);
  }

  private t(key: Parameters<typeof translate>[1]): string {
    return translate(this.locale(), key);
  }

  private day(value: string | null): string {
    const date = new Date(value ?? "");
    return Number.isNaN(date.getTime())
      ? "—"
      : new Intl.DateTimeFormat(this.locale(), { dateStyle: "medium" }).format(date);
  }

  private async load(): Promise<void> {
    if (this.hass === undefined) return;
    this.loading = true;
    this.errorMessage = "";
    try {
      [this.datasets, this.bundled] = await Promise.all([
        listDatasets(this.hass),
        listBundledSources(this.hass),
      ]);
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
    } finally {
      this.loading = false;
    }
  }

  private async refresh(): Promise<void> {
    if (this.hass === undefined || !this.admin) return;
    this.loading = true;
    this.errorMessage = "";
    this.notice = "";
    try {
      this.datasets = await refreshDatasets(this.hass);
      this.notice = this.t("datasets.refreshed");
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
    } finally {
      this.loading = false;
    }
  }

  private async install(dataset: DatasetStatusRecord): Promise<void> {
    if (this.hass === undefined || !this.admin) return;
    this.loading = true;
    this.errorMessage = "";
    this.notice = "";
    try {
      const result = await installDataset(this.hass, dataset.dataset_id, dataset.available_version);
      this.datasets = result.statuses;
      this.notice = this.t("datasets.installed");
      this.dispatchEvent(new CustomEvent("locklearn-refresh", { bubbles: true, composed: true }));
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
    } finally {
      this.loading = false;
    }
  }

  private attributionKey(datasetId: string, sourceId: string): string {
    return `${datasetId}\u0000${sourceId}`;
  }

  private async toggleAttributions(datasetId: string, sourceId: string): Promise<void> {
    if (this.hass === undefined) return;
    const key = this.attributionKey(datasetId, sourceId);
    const current = this.attributionPages[key];
    if (current !== undefined) {
      this.attributionPages = {
        ...this.attributionPages,
        [key]: { ...current, expanded: !current.expanded },
      };
      return;
    }
    this.attributionPages = {
      ...this.attributionPages,
      [key]: { items: [], cursor: null, expanded: true, loading: true },
    };
    try {
      const page = await listDatasetAttributions(this.hass, datasetId, sourceId);
      this.attributionPages = {
        ...this.attributionPages,
        [key]: { ...page, expanded: true, loading: false },
      };
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
      this.attributionPages = {
        ...this.attributionPages,
        [key]: { items: [], cursor: null, expanded: true, loading: false },
      };
    }
  }

  private async loadMoreAttributions(datasetId: string, sourceId: string): Promise<void> {
    if (this.hass === undefined) return;
    const key = this.attributionKey(datasetId, sourceId);
    const current = this.attributionPages[key];
    if (current === undefined || current.cursor === null || current.loading) return;
    this.attributionPages = {
      ...this.attributionPages,
      [key]: { ...current, loading: true },
    };
    try {
      const page = await listDatasetAttributions(
        this.hass,
        datasetId,
        sourceId,
        current.cursor,
      );
      this.attributionPages = {
        ...this.attributionPages,
        [key]: {
          items: [...current.items, ...page.items],
          cursor: page.cursor,
          expanded: true,
          loading: false,
        },
      };
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : String(error);
      this.attributionPages = {
        ...this.attributionPages,
        [key]: { ...current, loading: false },
      };
    }
  }

  protected render() {
    return html`
      <section class="stack">
        <div class="intro">
          <h1>${this.t("datasets.title")}</h1>
          <p class="muted">${this.t("datasets.intro")}</p>
          ${this.admin
            ? html`<div class="actions">
                <button ?disabled=${this.loading} @click=${() => void this.refresh()}>
                  ${this.t("datasets.check")}
                </button>
              </div>`
            : html`<p class="muted">${this.t("datasets.adminOnly")}</p>`}
        </div>
        ${this.errorMessage ? html`<div class="error" role="alert">${this.errorMessage}</div>` : nothing}
        ${this.notice ? html`<div class="notice" role="status">${this.notice}</div>` : nothing}
        ${this.loading && this.datasets.length === 0
          ? html`<p>${this.t("datasets.loading")}</p>`
          : this.datasets.length === 0
            ? html`<p>${this.t("datasets.empty")}</p>`
            : html`<div class="grid">${this.datasets.map((dataset) => this.renderDataset(dataset))}</div>`}
        ${this.bundled.map((source) => this.renderBundled(source))}
      </section>
    `;
  }

  /** Data that ships with LockLearn itself: its licence must be visible too. */
  private renderBundled(source: BundledSourceRecord) {
    const homepage = safeExternalUrl(source.url);
    const license = safeExternalUrl(source.license_url);
    const pictures = source.picture_count !== undefined;
    return html`<article class="card">
      <h2>${this.t(pictures ? "datasets.pictures" : "datasets.strokes")}</h2>
      <p>${source.attribution}</p>
      <p class="muted">
        ${this.t(pictures ? "datasets.picturesBody" : "datasets.strokesBody")
          .replace(
            "{n}",
            new Intl.NumberFormat(this.locale()).format(
              source.picture_count ?? source.character_count ?? 0,
            ),
          )
          .replace("{release}", source.release)}
      </p>
      <p>
        ${homepage
          ? html`<a href=${homepage} target="_blank" rel="noopener noreferrer">${source.name}</a>`
          : source.name}
        ·
        ${license
          ? html`<a href=${license} target="_blank" rel="noopener noreferrer">${source.license_id}</a>`
          : source.license_id}
      </p>
    </article>`;
  }

  private renderDataset(dataset: DatasetStatusRecord) {
    const hasWarning = dataset.error !== null || dataset.stale_sources.length > 0;
    const releaseUrl = safeExternalUrl(dataset.release_url);
    return html`
      <article class="card">
        <h2>${dataset.name}</h2>
        ${dataset.private ? html`<p><ll-chip>${this.t("manage.privatePack")}</ll-chip></p>` : nothing}
        <p class="muted">
          ${this.t(STATE_LABELS[dataset.state])}${dataset.installed_version === null
            ? nothing
            : html` · ${dataset.installed_version}`}
        </p>
        ${hasWarning
          ? html`<div class="warning" role="status">
              ${dataset.error ? html`<div>${dataset.error}</div>` : nothing}
              ${dataset.stale_sources.length > 0
                ? html`<div>${labelled(this.t("datasets.stale"), this.locale())} ${dataset.stale_sources.join(", ")}</div>`
                : nothing}
            </div>`
          : nothing}
        ${dataset.changelog
          ? html`<h3>${this.t("datasets.changelog")}</h3><p>${dataset.changelog}</p>`
          : nothing}
        ${releaseUrl
          ? html`<p><a href=${releaseUrl} target="_blank" rel="noopener noreferrer">${this.t("datasets.release")}</a></p>`
          : nothing}
        ${this.admin && (dataset.update_available || dataset.installed_version === null) && dataset.available_version
          ? html`<div class="actions">
              <button class="primary" ?disabled=${this.loading} @click=${() => void this.install(dataset)}>
                ${dataset.installed_version === null ? this.t("datasets.install") : this.t("datasets.update")}
              </button>
            </div>`
          : nothing}
        <details>
          <summary>${this.t("datasets.details")}</summary>
          <dl class="section-body">
            <dt>${this.t("datasets.availableVersion")}</dt><dd>${dataset.available_version ?? "—"}</dd>
            <dt>${this.t("datasets.sourceAge")}</dt>
            <dd>${dataset.source_age_days === null ? "—" : `${dataset.source_age_days} ${this.t("datasets.days")}`}</dd>
            <dt>${this.t("datasets.disk")}</dt><dd>${formatDatasetBytes(dataset.cache_bytes)}</dd>
            <dt>${this.t("datasets.builtAt")}</dt><dd>${this.day(dataset.built_at_utc)}</dd>
          </dl>
        </details>
        <h3>${this.t("datasets.sources")}</h3>
        ${dataset.sources.length === 0
          ? html`<p class="muted">${this.t("datasets.noSources")}</p>`
          : html`<ul class="rows">${dataset.sources.map((source) => {
              const sourceUrl = safeExternalUrl(source.homepage);
              const key = this.attributionKey(dataset.dataset_id, source.source_id);
              const page = this.attributionPages[key];
              return html`
                <li>
                  <strong>${source.name}</strong> — ${source.provider}
                  <div class="meta">${source.attribution_template}</div>
                  <div class="meta">
                    ${labelled(this.t("datasets.upstream"), this.locale())} ${source.upstream_version}
                    ${source.upstream_date ? html` · ${source.upstream_date}` : nothing}
                    · ${source.provenance_records} ${this.t("datasets.records")}
                    ${source.modified_records > 0 ? html` · ${source.modified_records} ${this.t("datasets.modified")}` : nothing}
                  </div>
                  ${sourceUrl
                    ? html`<a href=${sourceUrl} target="_blank" rel="noopener noreferrer">${this.t("datasets.sourcePage")}</a>`
                    : nothing}
                  ${source.attribution_records > 0
                    ? html`
                        <div class="actions">
                          <button
                            type="button"
                            @click=${() => void this.toggleAttributions(dataset.dataset_id, source.source_id)}
                          >
                            ${page?.expanded
                              ? this.t("datasets.hideAttributions")
                              : this.t("datasets.showAttributions")}
                          </button>
                        </div>
                        ${page?.expanded
                          ? html`
                              <div class="notice">
                                <strong>${this.t("datasets.individualAttributions")}</strong>
                                ${page.loading && page.items.length === 0
                                  ? html`<p>${this.t("datasets.loading")}</p>`
                                  : html`<ul class="rows">
                                      ${page.items.map((item) => html`
                                        <li>
                                          ${item.attribution_text}
                                          <div class="meta">
                                            ${item.source_record_id ?? "—"}
                                            ${item.author ? html` · ${item.author}` : nothing}
                                            ${item.language_tag ? html` · ${item.language_tag}` : nothing}
                                            ${item.modified_from_source
                                              ? html` · ${this.t("datasets.modified")}`
                                              : nothing}
                                          </div>
                                        </li>
                                      `)}
                                    </ul>`}
                                ${page.cursor !== null
                                  ? html`<button
                                      type="button"
                                      ?disabled=${page.loading}
                                      @click=${() => void this.loadMoreAttributions(dataset.dataset_id, source.source_id)}
                                    >
                                      ${this.t("datasets.loadMore")}
                                    </button>`
                                  : nothing}
                              </div>`
                          : nothing}
                      `
                    : nothing}
                </li>
              `;
            })}</ul>`}
        <h3>${this.t("datasets.licenses")}</h3>
        ${dataset.licenses.length === 0
          ? html`<p class="muted">${this.t("datasets.noLicenses")}</p>`
          : html`<ul class="rows">${dataset.licenses.map((license) => html`
              <li>
                <strong>${license.name}</strong>
                <span class="meta">(${license.license_id} · ${license.license_scope})</span>
                <div class="meta">
                  ${license.attribution_required ? this.t("datasets.attributionRequired") : this.t("datasets.attributionOptional")}
                  · ${license.commercial_use_allowed ? this.t("datasets.commercialAllowed") : this.t("datasets.commercialBlocked")}
                  ${license.share_alike ? html` · ${this.t("datasets.shareAlike")}` : nothing}
                </div>
                ${safeExternalUrl(license.source_url)
                  ? html`<a href=${safeExternalUrl(license.source_url)!} target="_blank" rel="noopener noreferrer">${this.t("datasets.licensePage")}</a>`
                  : nothing}
              </li>
            `)}</ul>`}
      </article>
    `;
  }
}

if (globalThis.customElements !== undefined && customElements.get("locklearn-dataset-view") === undefined) {
  customElements.define("locklearn-dataset-view", LockLearnDatasetView);
}

declare global {
  interface HTMLElementTagNameMap {
    "locklearn-dataset-view": LockLearnDatasetView;
  }
}
