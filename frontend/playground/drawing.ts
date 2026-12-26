/**
 * Try-out page for the drawing engine (ADR-0058). Development only: it is not
 * part of the Home Assistant panel bundle. It talks to
 * `scripts/drawing_playground.py` through the dev server proxy.
 */
import { LitElement, css, html, nothing } from "lit";
import { customElement, query, state } from "lit/decorators.js";

import "../src/draw-surface";
import {
  DRAW_LABELS,
  type CharacterResultPayload,
  type DefectPayload,
  type GuideLevel,
  type Stroke,
  type StrokeModelPayload,
  type StrokeVerdictPayload,
} from "../src/draw-model";
import {
  buildPatterns,
  recognize,
  type RecognitionCandidate,
  type RecognitionPattern,
} from "../src/draw-recognizer";
import type { DrawStrokeEventDetail, LockLearnDrawSurface } from "../src/draw-surface";

type Mode = "steps" | "memory" | "search";

interface Timing {
  roundTrip: number;
  server: number;
}

const API = "/drawing-api";
const LABELS = DRAW_LABELS.fr;

async function call<T>(path: string, body?: unknown): Promise<{ value: T; timing: Timing }> {
  const started = performance.now();
  const response = await fetch(`${API}${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  // Without the evaluator the dev server answers with an empty error page.
  const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) throw new Error(String(payload.error ?? `HTTP ${response.status}`));
  return {
    value: (payload.result ?? payload) as T,
    timing: {
      roundTrip: performance.now() - started,
      server: typeof payload.server_ms === "number" ? payload.server_ms : 0,
    },
  };
}

@customElement("drawing-playground")
export class DrawingPlayground extends LitElement {
  static styles = css`
    :host {
      display: block;
      max-width: 880px;
      margin: 0 auto;
      padding: 16px;
    }
    h1 {
      margin: 0 0 4px;
      font-size: 1.5rem;
    }
    p {
      margin: 0 0 12px;
      color: var(--muted);
    }
    .layout {
      display: grid;
      gap: 16px;
      grid-template-columns: minmax(0, 420px) minmax(0, 1fr);
      align-items: start;
    }
    @media (max-width: 760px) {
      .layout {
        grid-template-columns: 1fr;
      }
    }
    .panel {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: 18px;
      padding: 14px;
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
      margin-bottom: 12px;
    }
    button,
    select {
      min-height: 44px;
      padding: 0 14px;
      border: 1px solid var(--line);
      border-radius: 12px;
      background: var(--raised);
      color: var(--text);
      font: inherit;
      cursor: pointer;
    }
    button[aria-pressed="true"],
    button.primary {
      background: var(--lamp);
      border-color: var(--lamp);
      color: var(--on-lamp);
      font-weight: 600;
    }
    button:focus-visible,
    select:focus-visible {
      outline: 3px solid var(--lamp);
      outline-offset: 2px;
    }
    .glyph {
      min-width: 44px;
      padding: 0 8px;
      font-size: 1.4rem;
    }
    label {
      display: inline-flex;
      gap: 6px;
      align-items: center;
      color: var(--muted);
    }
    .grade {
      font-size: 4rem;
      font-weight: 700;
      line-height: 1;
      color: var(--lamp);
    }
    .grade.A,
    .grade.B {
      color: var(--ok);
    }
    .grade.D {
      color: var(--ko);
    }
    ul {
      margin: 8px 0 0;
      padding-left: 20px;
    }
    li.major {
      color: var(--ko);
    }
    li.minor {
      color: var(--lamp);
    }
    .timing {
      margin-top: 12px;
      font-size: 0.875rem;
      color: var(--muted);
    }
    .error {
      color: var(--ko);
    }
    .blocked h2 {
      margin: 0 0 8px;
      font-size: 1.125rem;
      color: var(--ko);
    }
    .blocked pre {
      margin: 0 0 12px;
      padding: 10px 12px;
      border: 1px solid var(--line);
      border-radius: 10px;
      overflow-x: auto;
      font-size: 1rem;
    }
    .blocked .detail {
      margin: 12px 0 0;
      font-size: 0.875rem;
    }
    .candidates button {
      font-size: 2rem;
      min-width: 64px;
      min-height: 64px;
    }
  `;

  @state() private characters: string[] = [];
  @state() private attribution = "";
  @state() private character = "";
  @state() private model?: StrokeModelPayload;
  @state() private mode: Mode = "steps";
  @state() private guide: GuideLevel = "numbers";
  @state() private profile = "standard";
  @state() private leftHanded = false;
  @state() private accepted = 0;
  @state() private revealed = false;
  @state() private result?: CharacterResultPayload;
  @state() private verdict?: StrokeVerdictPayload;
  @state() private defects: DefectPayload[] = [];
  @state() private timing?: Timing;
  @state() private candidates: RecognitionCandidate[] = [];
  @state() private searchMs = 0;
  @state() private error = "";
  /** The evaluator did not answer: there is nothing to draw against. */
  @state() private unavailable = false;

  @query("locklearn-draw-surface") private surface?: LockLearnDrawSurface;

  private patterns: RecognitionPattern[] = [];

  connectedCallback(): void {
    super.connectedCallback();
    void this.load();
  }

  private async load(): Promise<void> {
    this.unavailable = false;
    this.error = "";
    try {
      const list = await call<{ characters: string[]; source: { attribution?: string } }>(
        "/characters",
      );
      this.characters = list.value.characters;
      this.attribution = list.value.source.attribution ?? "";
      const models = await call<{ models: Record<string, StrokeModelPayload> }>("/models");
      this.patterns = buildPatterns(models.value.models);
      await this.choose(this.characters.includes("本") ? "本" : this.characters[0]);
    } catch (err) {
      this.unavailable = true;
      this.error = String(err);
    }
  }

  private async choose(character: string): Promise<void> {
    const response = await call<{ model: StrokeModelPayload }>(
      `/model?character=${encodeURIComponent(character)}`,
    );
    this.character = character;
    this.model = response.value.model;
    this.reset();
  }

  private reset(): void {
    this.surface?.clear();
    this.accepted = 0;
    this.revealed = false;
    this.result = undefined;
    this.verdict = undefined;
    this.defects = [];
    this.candidates = [];
    this.error = "";
  }

  private setMode(mode: Mode): void {
    this.mode = mode;
    this.reset();
  }

  private async onStroke(event: CustomEvent<DrawStrokeEventDetail>): Promise<void> {
    const { stroke, strokes } = event.detail;
    this.error = "";
    try {
      if (this.mode === "search") {
        const started = performance.now();
        this.candidates = recognize(strokes as unknown as Stroke[], this.patterns, 8);
        this.searchMs = performance.now() - started;
        return;
      }
      if (this.mode !== "steps" || this.model === undefined) return;
      const response = await call<StrokeVerdictPayload>("/stroke", {
        character: this.character,
        index: this.accepted,
        stroke,
        profile: this.profile,
      });
      this.verdict = response.value;
      this.timing = response.timing;
      if (!response.value.accepted) {
        this.surface?.undo();
        return;
      }
      this.accepted += 1;
      if (this.accepted === this.model.strokes.length) await this.check(true);
    } catch (err) {
      this.error = String(err);
    }
  }

  private async check(guided: boolean): Promise<void> {
    try {
      const response = await call<CharacterResultPayload>("/character", {
        character: this.character,
        strokes: this.surface?.getStrokes() ?? [],
        guided,
        profile: this.profile,
      });
      this.result = response.value;
      this.defects = response.value.defects;
      this.timing = response.timing;
      this.revealed = true;
    } catch (err) {
      this.error = String(err);
    }
  }

  private describe(defect: DefectPayload): string {
    const stroke =
      defect.drawn_index !== null
        ? `Trait ${defect.drawn_index + 1}`
        : `Trait attendu ${(defect.model_index ?? 0) + 1}`;
    const detail =
      defect.detail === "too_short" ? " (trop court)" : defect.detail === "too_long" ? " (trop long)" : "";
    return `${stroke} : ${LABELS.defects[defect.kind].toLowerCase()}${detail}`;
  }

  private renderResult() {
    if (this.mode === "search") {
      return html`
        <p>Dessinez un caractère : les plus proches s'affichent après chaque trait.</p>
        <div class="row candidates">
          ${this.candidates.map(
            (candidate) =>
              html`<button lang="ja" title=${candidate.score.toFixed(3)}>${candidate.key}</button>`,
          )}
        </div>
        ${this.candidates.length > 0
          ? html`<div class="timing">
              Recherche sur l'appareil : ${this.searchMs.toFixed(1)} ms parmi
              ${this.patterns.length} caractères.
            </div>`
          : nothing}
      `;
    }
    const verdict = this.verdict;
    const list = this.result?.defects ?? verdict?.defects ?? [];
    return html`
      ${this.result !== undefined
        ? html`<div class="grade ${this.result.grade}" aria-label="Note ${this.result.grade}">
            ${this.result.grade}
          </div>`
        : verdict !== undefined
          ? html`<p>
              ${verdict.accepted
                ? `Trait ${verdict.expected_index + 1} accepté.`
                : `Trait ${verdict.expected_index + 1} refusé, recommencez-le.`}
            </p>`
          : html`<p>
              ${this.mode === "steps"
                ? "Tracez le trait indiqué."
                : "Tracez le caractère de mémoire, puis vérifiez."}
            </p>`}
      ${list.length > 0
        ? html`<ul>
            ${list.map(
              (defect) => html`<li class=${defect.severity}>${this.describe(defect)}</li>`,
            )}
          </ul>`
        : this.result !== undefined
          ? html`<p>Aucun défaut.</p>`
          : nothing}
      ${this.timing !== undefined
        ? html`<div class="timing">
            Aller-retour : ${this.timing.roundTrip.toFixed(1)} ms, dont calcul côté serveur :
            ${this.timing.server.toFixed(2)} ms.
          </div>`
        : nothing}
    `;
  }

  private renderUnavailable() {
    return html`
      <h1>Essai du moteur de dessin</h1>
      <div class="panel blocked" role="alert">
        <h2>Le serveur d'évaluation ne répond pas</h2>
        <p>
          Sans lui, la page n'a ni caractères ni modèles de traits à afficher. Arrêtez cette page
          dans son terminal (Ctrl+C), puis lancez la page et le serveur ensemble depuis le dossier
          <code>frontend</code> :
        </p>
        <pre>npm run playground</pre>
        <button type="button" class="primary" @click=${() => void this.load()}>Réessayer</button>
        <p class="detail">Détail technique : ${this.error}</p>
      </div>
    `;
  }

  render() {
    const showModel = this.mode === "steps" || this.revealed;
    const guide: GuideLevel =
      this.mode === "search" ? "none" : this.mode === "memory" ? (this.revealed ? "numbers" : "none") : this.guide;
    if (this.unavailable) return this.renderUnavailable();
    return html`
      <h1>Essai du moteur de dessin</h1>
      <p>
        Outil de développement. Tracés : ${this.attribution || "source non chargée"}. Aucun dessin
        n'est enregistré.
      </p>
      ${this.error ? html`<p class="error" role="alert">${this.error}</p>` : nothing}
      <div class="row" role="group" aria-label="Mode">
        ${(
          [
            ["steps", "Pas à pas"],
            ["memory", "De mémoire"],
            ["search", "Recherche par le dessin"],
          ] as const
        ).map(
          ([mode, label]) =>
            html`<button aria-pressed=${this.mode === mode} @click=${() => this.setMode(mode)}>
              ${label}
            </button>`,
        )}
      </div>
      ${this.mode === "search"
        ? nothing
        : html`<div class="row" role="group" aria-label="Caractère">
            ${this.characters.map(
              (character) =>
                html`<button
                  class="glyph"
                  lang="ja"
                  aria-pressed=${this.character === character}
                  @click=${() => this.choose(character)}
                >
                  ${character}
                </button>`,
            )}
          </div>`}
      <div class="layout">
        <div>
          <locklearn-draw-surface
            language="fr"
            .model=${showModel ? this.model : undefined}
            .guide=${guide}
            .nextStroke=${this.mode === "steps" && !this.revealed ? this.accepted : -1}
            .defects=${this.defects}
            .alignment=${this.revealed ? this.result?.alignment : undefined}
            ?left-handed=${this.leftHanded}
            ?disabled=${this.revealed}
            @locklearn-stroke=${this.onStroke}
            @locklearn-drawing-changed=${() => {
              if (this.mode === "search") this.candidates = [];
            }}
          ></locklearn-draw-surface>
          <div class="row" style="margin-top:12px">
            ${this.mode === "memory" && !this.revealed
              ? html`<button class="primary" @click=${() => this.check(false)}>Vérifier</button>`
              : nothing}
            ${this.mode === "steps"
              ? html`<button @click=${() => this.surface?.playGuide()}>Montrer l'ordre</button>`
              : nothing}
            <button @click=${() => this.reset()}>Recommencer</button>
          </div>
        </div>
        <div class="panel" aria-live="polite">${this.renderResult()}</div>
      </div>
      <div class="row" style="margin-top:16px">
        ${this.mode === "steps"
          ? html`<label>
              Guide
              <select
                @change=${(event: Event) => {
                  this.guide = (event.target as HTMLSelectElement).value as GuideLevel;
                }}
              >
                <option value="numbers">Fantôme et numéros</option>
                <option value="outline">Fantôme</option>
                <option value="none">Aucun</option>
              </select>
            </label>`
          : nothing}
        <label>
          Tolérance
          <select
            @change=${(event: Event) => {
              this.profile = (event.target as HTMLSelectElement).value;
            }}
          >
            <option value="standard">Standard</option>
            <option value="child">Enfant</option>
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            @change=${(event: Event) => {
              this.leftHanded = (event.target as HTMLInputElement).checked;
            }}
          />
          Gaucher
        </label>
      </div>
    `;
  }
}
