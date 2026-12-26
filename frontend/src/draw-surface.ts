import { LitElement, css, html, nothing, svg, type PropertyValues } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";

import {
  DRAW_LABELS,
  MAX_STROKES,
  PointerGate,
  StrokeRecorder,
  drawingFeedback,
  guideStrokes,
  inkWidth,
  pointerKind,
  strokePayload,
  toUnit,
  type DefectPayload,
  type DefectSeverity,
  type GuideLevel,
  type GuideStroke,
  type InkPoint,
  type PointerKind,
  type StrokeModelPayload,
} from "./draw-model";
import type { UiLanguage } from "./i18n";

interface DrawnStroke {
  ink: InkPoint[];
  kind: PointerKind;
}

export interface DrawStrokeEventDetail {
  /** Index of the stroke that was just finished. */
  index: number;
  stroke: number[][];
  strokes: number[][][];
}

export interface DrawChangeEventDetail {
  strokes: number[][][];
}

type InkTone = "ink" | DefectSeverity;

/**
 * Drawing surface for kana and kanji practice (ADR-0058).
 *
 * It captures strokes from a finger, a stylus or a mouse, shows the guide and
 * the defects returned by the backend evaluator, and never judges a drawing
 * itself. Stroke coordinates only leave the element through its events.
 */
@customElement("locklearn-draw-surface")
export class LockLearnDrawSurface extends LitElement {
  static styles = css`
    :host {
      --_ink: var(--ll-draw-ink, var(--primary-text-color, #1c1b19));
      --_surface: var(--ll-draw-surface, var(--card-background-color, #ffffff));
      --_line: var(--ll-draw-line, var(--divider-color, #c9ccd1));
      --_ghost: var(--ll-draw-ghost, var(--secondary-text-color, #6b7280));
      --_accent: var(--ll-draw-accent, var(--primary-color, #b36b00));
      --_minor: var(--ll-draw-minor, var(--warning-color, #b26a00));
      --_major: var(--ll-draw-major, var(--error-color, #b3261e));
      display: block;
      max-width: var(--ll-draw-max-size, 420px);
      margin-inline: auto;
    }
    .frame {
      position: relative;
      aspect-ratio: 1;
      border: 1px solid var(--_line);
      border-radius: var(--ll-draw-radius, 18px);
      background: var(--_surface);
      overflow: hidden;
    }
    .frame > * {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    .pad {
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
      cursor: crosshair;
      outline: none;
    }
    .pad:focus-visible {
      outline: 3px solid var(--_accent);
      outline-offset: -3px;
    }
    :host([disabled]) .pad {
      cursor: default;
    }
    svg {
      pointer-events: none;
    }
    .axis {
      stroke: var(--_line);
      stroke-width: 3;
      stroke-dasharray: 14 14;
    }
    .ghost,
    .hint,
    .model,
    .play {
      fill: none;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .ghost {
      stroke: var(--_ghost);
      stroke-width: 34;
      opacity: 0.22;
    }
    .hint {
      stroke: var(--_accent);
      stroke-width: 34;
      opacity: 0.5;
    }
    .start {
      fill: var(--_accent);
    }
    .arrow {
      fill: var(--_ink);
    }
    .number {
      fill: var(--_ink);
      stroke: var(--_surface);
      stroke-width: 12;
      paint-order: stroke;
      font: 600 46px system-ui, sans-serif;
      text-anchor: middle;
      dominant-baseline: central;
    }
    .play {
      stroke: var(--_accent);
      stroke-width: 34;
      stroke-dasharray: 1;
      stroke-dashoffset: 1;
      animation: draw 0.5s ease-out forwards;
      animation-delay: calc(var(--i) * 0.6s);
    }
    @keyframes draw {
      to {
        stroke-dashoffset: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .play {
        animation: none;
        stroke-dashoffset: 0;
      }
    }
    .model {
      stroke-width: 12;
      stroke-dasharray: 26 22;
    }
    .model.minor {
      stroke: var(--_minor);
    }
    .model.major,
    .model.missing {
      stroke: var(--_major);
    }
    .tools {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-top: 8px;
    }
    :host([left-handed]) .tools {
      flex-direction: row-reverse;
    }
    .status {
      flex: 1;
      margin: 0;
      color: var(--_ghost);
      font-size: 0.875rem;
    }
    :host([left-handed]) .status {
      text-align: end;
    }
    button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 44px;
      min-height: 44px;
      padding: 0 10px;
      border: 1px solid var(--_line);
      border-radius: 12px;
      background: var(--_surface);
      color: var(--_ink);
      font: inherit;
      cursor: pointer;
    }
    button:disabled {
      opacity: 0.45;
      cursor: default;
    }
    button:focus-visible {
      outline: 3px solid var(--_accent);
      outline-offset: 2px;
    }
    button svg {
      width: 22px;
      height: 22px;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .probe {
      display: none;
    }
  `;

  /** Stroke model of the expected character; omit it for a drawing from memory. */
  @property({ attribute: false }) model?: StrokeModelPayload;
  @property() guide: GuideLevel = "outline";
  /** Stroke to draw next, highlighted with its start and direction; -1 for none. */
  @property({ type: Number, attribute: "next-stroke" }) nextStroke = -1;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true, attribute: "left-handed" })
  leftHanded = false;
  @property() language: UiLanguage = "en";
  /** Defects returned by the backend evaluator for the current drawing. */
  @property({ attribute: false }) defects: readonly DefectPayload[] = [];
  /** Fit of the drawing onto the model, as returned with a free drawing. */
  @property({ attribute: false }) alignment?: {
    scale: number;
    dx: number;
    dy: number;
  };

  @state() private strokeCount = 0;
  @state() private playing = false;

  // Both are null until the first render.
  @query("canvas") private canvas!: HTMLCanvasElement | null;
  @query(".pad") private pad!: HTMLElement | null;

  private strokes: DrawnStroke[] = [];
  private recorder = new StrokeRecorder();
  private gate = new PointerGate();
  private activeKind: PointerKind = "mouse";
  private activeRect?: DOMRect;
  private resizeObserver?: ResizeObserver;

  /** Strokes drawn so far, as sent to the backend. */
  getStrokes(): number[][][] {
    return this.strokes.map((stroke) => strokePayload(stroke.ink));
  }

  undo(): void {
    if (this.strokes.length === 0) return;
    this.strokes.pop();
    this.afterEdit();
  }

  clear(): void {
    if (this.strokes.length === 0) return;
    this.strokes = [];
    this.afterEdit();
  }

  /** Replay the stroke order of the model over the guide. */
  async playGuide(): Promise<void> {
    this.playing = false;
    await this.updateComplete;
    this.playing = true;
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(() => this.resizeCanvas());
    }
    // Nothing is rendered on the first connection: firstUpdated observes then.
    this.observeCanvas();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    // A stroke in progress cannot end once the surface has left the page.
    this.gate.reset();
    this.recorder.finish();
    this.activeRect = undefined;
  }

  protected firstUpdated(): void {
    this.observeCanvas();
    this.resizeCanvas();
  }

  private observeCanvas(): void {
    if (this.canvas) this.resizeObserver?.observe(this.canvas);
  }

  protected updated(changed: PropertyValues<this>): void {
    if (changed.has("defects")) this.redraw();
  }

  private get labels() {
    return DRAW_LABELS[this.language] ?? DRAW_LABELS.en;
  }

  private afterEdit(): void {
    this.strokeCount = this.strokes.length;
    this.redraw();
    this.dispatchEvent(
      new CustomEvent<DrawChangeEventDetail>("locklearn-drawing-changed", {
        detail: { strokes: this.getStrokes() },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private sample(event: PointerEvent) {
    const rect = this.activeRect ?? this.pad?.getBoundingClientRect();
    const [x, y] =
      rect === undefined ? [0, 0] : toUnit(event.clientX, event.clientY, rect);
    return {
      pointerId: event.pointerId,
      kind: pointerKind(event.pointerType),
      x,
      y,
      pressure: event.pressure,
      time: event.timeStamp,
    };
  }

  private onPointerDown(event: PointerEvent): void {
    if (event.pointerType === "pen") this.gate.notePen(event.timeStamp);
    if (this.disabled || this.strokes.length >= MAX_STROKES) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    this.activeRect = this.pad?.getBoundingClientRect();
    const sample = this.sample(event);
    const interrupted = this.gate.active;
    if (!this.gate.begin(sample)) return;
    event.preventDefault();
    if (interrupted !== undefined) {
      try {
        this.pad?.releasePointerCapture(interrupted);
      } catch {
        // The interrupted pointer was not captured or is already gone.
      }
    }
    try {
      this.pad?.setPointerCapture(event.pointerId);
    } catch {
      // Capture only keeps a stroke alive outside the surface; drawing works without it.
    }
    this.activeKind = sample.kind;
    this.recorder.finish();
    // A stylus took over from a resting palm: what the palm drew is erased.
    if (interrupted !== undefined) this.redraw();
    this.recorder.add(sample);
    this.paintLive();
  }

  private onPointerMove(event: PointerEvent): void {
    if (!this.gate.owns(event.pointerId)) {
      if (event.pointerType === "pen") this.gate.notePen(event.timeStamp);
      return;
    }
    event.preventDefault();
    const coalesced = event.getCoalescedEvents?.() ?? [];
    for (const item of coalesced.length > 0 ? coalesced : [event]) {
      if (this.recorder.add(this.sample(item))) this.paintLive();
    }
  }

  /** Also ends a stroke whose pointer capture was lost without a pointerup. */
  private onPointerUp(event: PointerEvent): void {
    if (!this.gate.owns(event.pointerId)) return;
    this.gate.end(this.sample(event));
    this.activeRect = undefined;
    const ink = this.recorder.finish();
    if (ink.length === 0) return;
    this.strokes.push({ ink, kind: this.activeKind });
    this.strokeCount = this.strokes.length;
    const strokes = this.getStrokes();
    this.dispatchEvent(
      new CustomEvent<DrawStrokeEventDetail>("locklearn-stroke", {
        detail: {
          index: strokes.length - 1,
          stroke: strokes[strokes.length - 1],
          strokes,
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onPointerCancel(event: PointerEvent): void {
    if (!this.gate.owns(event.pointerId)) return;
    this.gate.end(this.sample(event));
    this.activeRect = undefined;
    this.recorder.finish();
    this.redraw();
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (this.disabled) return;
    if (event.key === "Backspace" || (event.key === "z" && (event.ctrlKey || event.metaKey))) {
      event.preventDefault();
      this.undo();
    }
  }

  private resizeCanvas(): void {
    const canvas = this.canvas;
    if (!canvas) return;
    const side = Math.round(canvas.clientWidth * (globalThis.devicePixelRatio || 1));
    if (side > 0 && canvas.width !== side) {
      canvas.width = side;
      canvas.height = side;
    }
    this.redraw();
  }

  private tone(name: InkTone): string {
    const probe = this.renderRoot.querySelector<HTMLElement>(`.probe.${name}`);
    return probe === null ? "#000" : getComputedStyle(probe).color;
  }

  private redraw(): void {
    const context = this.canvas?.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, context.canvas.width, context.canvas.height);
    const feedback = drawingFeedback(this.defects);
    this.strokes.forEach((stroke, index) => {
      const tone = feedback.drawn.get(index)?.severity ?? "ink";
      this.paintInk(context, stroke.ink, stroke.kind, this.tone(tone));
    });
  }

  private paintLive(): void {
    const context = this.canvas?.getContext("2d");
    if (!context) return;
    const ink = this.recorder.ink;
    this.paintInk(context, ink.slice(-2), this.activeKind, this.tone("ink"));
  }

  private paintInk(
    context: CanvasRenderingContext2D,
    ink: readonly InkPoint[],
    kind: PointerKind,
    color: string,
  ): void {
    const side = context.canvas.width;
    context.strokeStyle = color;
    context.fillStyle = color;
    context.lineCap = "round";
    context.lineJoin = "round";
    if (ink.length === 1) {
      context.beginPath();
      context.arc(
        ink[0].x * side,
        ink[0].y * side,
        (inkWidth(ink[0].pressure, kind) * side) / 2,
        0,
        Math.PI * 2,
      );
      context.fill();
      return;
    }
    for (let index = 1; index < ink.length; index += 1) {
      const from = ink[index - 1];
      const to = ink[index];
      context.lineWidth = inkWidth((from.pressure + to.pressure) / 2, kind) * side;
      context.beginPath();
      context.moveTo(from.x * side, from.y * side);
      context.lineTo(to.x * side, to.y * side);
      context.stroke();
    }
  }

  /** Maps model coordinates onto a free drawing that was fitted to the model. */
  private get modelTransform(): string {
    const fit = this.alignment;
    if (fit === undefined || !(fit.scale > 0)) return "";
    return `translate(${(-fit.dx / fit.scale) * 1000} ${(-fit.dy / fit.scale) * 1000}) scale(${
      1 / fit.scale
    })`;
  }

  private renderGuide(strokes: readonly GuideStroke[]) {
    if (this.guide === "none") return nothing;
    const next = strokes[this.nextStroke];
    return svg`
      ${strokes.map((stroke) => svg`<polyline class="ghost" points=${stroke.points} />`)}
      ${
        this.playing
          ? strokes.map(
              (stroke) =>
                svg`<polyline class="play" pathLength="1" style="--i:${stroke.index}"
                  points=${stroke.points} />`,
            )
          : nothing
      }
      ${next === undefined ? nothing : svg`<polyline class="hint" points=${next.points} />`}
    `;
  }

  /** Guide marks drawn above the ink, so that the strokes drawn do not hide them. */
  private renderGuideMarks(strokes: readonly GuideStroke[]) {
    if (this.guide === "none") return nothing;
    const next = strokes[this.nextStroke];
    return svg`
      ${
        next === undefined
          ? nothing
          : svg`<circle class="start" cx=${next.start[0]} cy=${next.start[1]} r="30" />
              <polygon class="arrow" points=${next.arrow} />`
      }
      ${
        this.guide === "numbers"
          ? strokes.map(
              (stroke) =>
                svg`<text class="number" x=${stroke.label[0]} y=${stroke.label[1]}>${
                  stroke.index + 1
                }</text>`,
            )
          : nothing
      }
    `;
  }

  private renderFeedback(strokes: readonly GuideStroke[]) {
    if (this.defects.length === 0 || strokes.length === 0) return nothing;
    const feedback = drawingFeedback(this.defects);
    const shown = [...feedback.drawn.values()].filter(
      (entry) => entry.modelIndex !== null && strokes[entry.modelIndex] !== undefined,
    );
    return svg`
      <g transform=${this.modelTransform}>
        ${shown.map(
          (entry) =>
            svg`<polyline class="model ${entry.severity}"
              points=${strokes[entry.modelIndex ?? 0].points} />`,
        )}
        ${feedback.missing
          .filter((index) => strokes[index] !== undefined)
          .map(
            (index) =>
              svg`<polyline class="model missing" points=${strokes[index].points} />`,
          )}
      </g>
    `;
  }

  render() {
    const labels = this.labels;
    const strokes = guideStrokes(this.model);
    const empty = this.strokeCount === 0;
    return html`
      <div class="frame">
        <svg viewBox="0 0 1000 1000" aria-hidden="true">
          <line class="axis" x1="500" y1="0" x2="500" y2="1000" />
          <line class="axis" x1="0" y1="500" x2="1000" y2="500" />
          <g transform=${this.modelTransform}>${this.renderGuide(strokes)}</g>
        </svg>
        <canvas aria-hidden="true"></canvas>
        <svg viewBox="0 0 1000 1000" aria-hidden="true">
          ${this.renderFeedback(strokes)}
          <g transform=${this.modelTransform}>${this.renderGuideMarks(strokes)}</g>
        </svg>
        <div
          class="pad"
          role="img"
          tabindex="0"
          aria-label=${labels.surface}
          @pointerdown=${this.onPointerDown}
          @pointermove=${this.onPointerMove}
          @pointerup=${this.onPointerUp}
          @pointercancel=${this.onPointerCancel}
          @lostpointercapture=${this.onPointerUp}
          @keydown=${this.onKeyDown}
          @contextmenu=${(event: Event) => event.preventDefault()}
        ></div>
      </div>
      <div class="tools">
        <button
          type="button"
          class="undo"
          aria-label=${labels.undo}
          title=${labels.undo}
          ?disabled=${empty || this.disabled}
          @click=${this.undo}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 14 4 9l5-5" />
            <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
          </svg>
        </button>
        <button
          type="button"
          class="clear"
          aria-label=${labels.clear}
          title=${labels.clear}
          ?disabled=${empty || this.disabled}
          @click=${this.clear}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
          </svg>
        </button>
        <p class="status" aria-live="polite">${labels.strokeCount(this.strokeCount)}</p>
      </div>
      <span class="probe ink" style="color:var(--_ink)"></span>
      <span class="probe minor" style="color:var(--_minor)"></span>
      <span class="probe major" style="color:var(--_major)"></span>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "locklearn-draw-surface": LockLearnDrawSurface;
  }
  interface HTMLElementEventMap {
    "locklearn-stroke": CustomEvent<DrawStrokeEventDetail>;
    "locklearn-drawing-changed": CustomEvent<DrawChangeEventDetail>;
  }
}
