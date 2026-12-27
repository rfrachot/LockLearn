import { LitElement, css, html, nothing } from "lit";
import { property, query, state } from "lit/decorators.js";

import "./draw-surface";
import {
  DRAW_LABELS,
  type CharacterResultPayload,
  type DefectPayload,
  type DrawingGrade,
  type StrokeModelPayload,
} from "./draw-model";
import type { DrawStrokeEventDetail, LockLearnDrawSurface } from "./draw-surface";
import { interfaceLanguage, translate, type UiLanguage } from "./i18n";
import {
  drawingModel,
  evaluateDrawing,
  evaluateStroke,
  type HomeAssistantLike,
} from "./protocol";
import { fillText, labelled, renderSparks, sessionStyles, type Translate } from "./session-ui";

export type DrawMode = "guided" | "memory";

export interface DrawnEventDetail {
  character: string;
  grade: DrawingGrade;
}

/**
 * One character to draw (ADR-0058). Guided: each stroke is checked as it is drawn,
 * over the model. From memory: the model only arrives with the result. The backend
 * judges, nothing is stored, and no card changes.
 */
export class LockLearnDrawPractice extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistantLike;
  @property() profileId = "";
  @property() character = "";
  @property() mode: DrawMode = "guided";

  @state() private model?: StrokeModelPayload;
  @state() private accepted = 0;
  @state() private drawn = 0;
  @state() private refused: readonly DefectPayload[] = [];
  @state() private result?: CharacterResultPayload;
  @state() private busy = false;
  @state() private errorMessage = "";

  @query("locklearn-draw-surface") private surface!: LockLearnDrawSurface | null;

  /** Drawings are checked one after the other, in the order they were drawn. */
  private queue: Promise<void> = Promise.resolve();
  private generation = 0;

  static styles = [
    sessionStyles,
    css`
      :host {
        display: grid;
        gap: var(--ll-space-4);
        width: 100%;
        max-width: none;
        --ll-draw-max-size: min(460px, 58dvh);
      }
      locklearn-draw-surface {
        width: 100%;
      }
      .grade {
        display: flex;
        align-items: center;
        gap: var(--ll-space-4);
        animation: reveal var(--ll-motion-enter) var(--ll-ease) backwards;
      }
      .grade b {
        position: relative;
        flex: none;
        display: grid;
        place-items: center;
        width: 64px;
        height: 64px;
        border-radius: 50%;
        color: var(--ll-on-lamp);
        background: var(--ll-lamp);
        font: 700 2rem/1 var(--ll-font-display);
        animation: pop var(--ll-motion-reward) var(--ll-ease) backwards;
      }
      .grade.D b {
        color: var(--ll-text);
        background: var(--ll-raised);
        border: 1px solid var(--ll-edge);
      }
      .defects {
        display: grid;
        gap: var(--ll-space-1);
        margin: 0;
        padding-inline-start: 1.2em;
      }
      .refused {
        color: var(--ll-ko);
        min-height: 1.5em;
      }
      .shake {
        animation: shake calc(var(--ll-motion-reward) * 0.6) ease-in-out;
      }
    `,
  ];

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (["character", "mode", "profileId"].some((name) => changed.has(name))) this.restart();
  }

  /** Clears the surface and starts the same character again. */
  restart(): void {
    this.generation += 1;
    this.surface?.clear();
    this.accepted = 0;
    this.drawn = 0;
    this.refused = [];
    this.result = undefined;
    this.errorMessage = "";
    this.model = undefined;
    if (this.mode === "guided") void this.loadModel();
  }

  private async loadModel(): Promise<void> {
    if (this.hass === undefined || this.character === "") return;
    const generation = this.generation;
    try {
      const model = await drawingModel(this.hass, this.profileId, this.character);
      if (generation === this.generation) this.model = model;
    } catch (error) {
      if (generation === this.generation) this.errorMessage = this.describeError(error);
    }
  }

  private describeError(error: unknown): string {
    return typeof error === "object" && error !== null && "message" in error
      ? String(error.message)
      : String(error);
  }

  private locale(): UiLanguage {
    return interfaceLanguage(this.hass);
  }

  private readonly t: Translate = (key, values) =>
    fillText(translate(this.locale(), key), values);

  private onStroke(event: CustomEvent<DrawStrokeEventDetail>): void {
    this.drawn = event.detail.strokes.length;
    if (this.mode === "guided") {
      const { stroke, index } = event.detail;
      const generation = this.generation;
      this.queue = this.queue.then(() => this.checkStroke(stroke, index, generation));
    }
  }

  private async checkStroke(
    stroke: number[][],
    index: number,
    generation: number,
  ): Promise<void> {
    const total = this.model?.strokes.length ?? 0;
    // A stroke drawn before the previous one was refused is gone with it.
    if (this.hass === undefined || generation !== this.generation) return;
    if (index !== this.accepted || index >= total) return;
    this.busy = true;
    this.errorMessage = "";
    try {
      const verdict = await evaluateStroke(
        this.hass,
        this.profileId,
        this.character,
        this.accepted,
        stroke,
      );
      if (generation !== this.generation) return;
      if (verdict.accepted) {
        this.refused = [];
        this.accepted += 1;
        if (this.accepted === total) await this.finish();
      } else {
        this.refused = verdict.defects;
        this.dropUnchecked();
      }
    } catch (error) {
      if (generation !== this.generation) return;
      this.errorMessage = this.describeError(error);
      this.dropUnchecked();
    } finally {
      this.busy = false;
    }
  }

  private dropUnchecked(): void {
    while ((this.surface?.getStrokes().length ?? 0) > this.accepted) this.surface?.undo();
  }

  private async finish(): Promise<void> {
    if (this.hass === undefined || this.surface === null) return;
    const generation = this.generation;
    this.busy = true;
    this.errorMessage = "";
    try {
      const { result, model } = await evaluateDrawing(
        this.hass,
        this.profileId,
        this.character,
        this.mode === "guided"
          ? this.surface.getStrokes().slice(0, this.accepted)
          : this.surface.getStrokes(),
      );
      if (generation !== this.generation) return;
      this.model = model;
      this.result = result;
      this.dispatchEvent(
        new CustomEvent<DrawnEventDetail>("locklearn-drawn", {
          detail: { character: this.character, grade: result.grade },
          bubbles: true,
          composed: true,
        }),
      );
    } catch (error) {
      if (generation === this.generation) this.errorMessage = this.describeError(error);
    } finally {
      this.busy = false;
    }
  }

  private describeDefect(defect: DefectPayload, withStroke = true): string {
    const labels = DRAW_LABELS[this.locale()];
    const label =
      (defect.severity === "minor" ? labels.minorDefects[defect.kind] : undefined) ??
      labels.defects[defect.kind];
    if (!withStroke) return label;
    const expected = defect.drawn_index === null;
    const index = (expected ? defect.model_index : defect.drawn_index) ?? 0;
    const name = this.t(expected ? "draw.expectedStroke" : "draw.stroke", { n: index + 1 });
    return `${labelled(name, this.locale())} ${label.toLocaleLowerCase(this.locale())}`;
  }

  protected render() {
    const guided = this.mode === "guided";
    const finished = this.result !== undefined;
    return html`
      <locklearn-draw-surface
        class=${this.refused.length > 0 ? "shake" : ""}
        .language=${this.locale()}
        .model=${this.model}
        .guide=${guided || finished ? "numbers" : "none"}
        .nextStroke=${guided && !finished ? this.accepted : -1}
        .defects=${this.result?.defects ?? []}
        .alignment=${this.result?.alignment}
        ?disabled=${finished || (guided && this.model === undefined)}
        @locklearn-stroke=${this.onStroke}
        @locklearn-drawing-changed=${(event: CustomEvent<{ strokes: number[][][] }>) => {
          this.drawn = event.detail.strokes.length;
          // Undo goes back one stroke in the model too.
          if (!finished) this.accepted = Math.min(this.accepted, this.drawn);
        }}
      ></locklearn-draw-surface>
      ${this.errorMessage
        ? html`<p class="error" role="alert">${this.errorMessage}</p>`
        : nothing}
      <div aria-live="polite">${finished ? this.renderResult() : this.renderHint(guided)}</div>
      <div class="actions">
        ${finished
          ? html`<ll-button @click=${() => this.restart()}>${this.t("draw.again")}</ll-button>`
          : guided
            ? html`<ll-button
                ?disabled=${this.model === undefined}
                @click=${() => void this.surface?.playGuide()}
                >${this.t("draw.showOrder")}</ll-button
              >`
            : html`<ll-button
                variant="primary"
                ?disabled=${this.busy || this.drawn === 0}
                @click=${() => void this.finish()}
                >${this.t("draw.check")}</ll-button
              >`}
        <slot></slot>
      </div>
    `;
  }

  private renderHint(guided: boolean) {
    if (!guided) return html`<p class="muted">${this.t("draw.memoryHelp")}</p>`;
    if (this.refused.length > 0) {
      return html`<p class="refused">
        ${this.describeDefect(this.refused[0], false)}. ${this.t("draw.tryAgain")}
      </p>`;
    }
    return html`<p class="muted">${this.t("draw.guidedHelp")}</p>`;
  }

  private renderResult() {
    const result = this.result!;
    return html`<div class="grade ${result.grade}">
        <b>${result.grade}${result.grade === "A" ? renderSparks() : nothing}</b>
        <h3>${this.t(`draw.grade.${result.grade}`)}</h3>
      </div>
      ${result.defects.length === 0
        ? nothing
        : html`<ul class="defects muted">
            ${result.defects.slice(0, 4).map((defect) => html`<li>${this.describeDefect(defect)}</li>`)}
          </ul>`}`;
  }
}

if (
  globalThis.customElements !== undefined &&
  customElements.get("locklearn-draw-practice") === undefined
) {
  customElements.define("locklearn-draw-practice", LockLearnDrawPractice);
}

declare global {
  interface HTMLElementTagNameMap {
    "locklearn-draw-practice": LockLearnDrawPractice;
  }
}
