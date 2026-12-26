import "../src/draw-surface";
import type { StrokeModelPayload } from "../src/draw-model";
import type { LockLearnDrawSurface } from "../src/draw-surface";

interface DrawHarnessState {
  strokes: number[][][];
  strokeEvents: number;
  changeEvents: number;
}

declare global {
  interface Window {
    drawHarness: DrawHarnessState;
  }
}

// A plain cross written for this harness: no third-party stroke data.
const model: StrokeModelPayload = {
  version: 1,
  strokes: [
    [
      [0.2, 0.5],
      [0.8, 0.5],
    ],
    [
      [0.5, 0.2],
      [0.5, 0.8],
    ],
  ],
};

const state: DrawHarnessState = { strokes: [], strokeEvents: 0, changeEvents: 0 };
window.drawHarness = state;

const surface = document.createElement("locklearn-draw-surface") as LockLearnDrawSurface;
const query = new URLSearchParams(window.location.search);
surface.model = model;
surface.guide = query.get("guide") === "none" ? "none" : "numbers";
surface.nextStroke = 0;
surface.disabled = query.get("disabled") === "1";
surface.addEventListener("locklearn-stroke", (event) => {
  state.strokeEvents += 1;
  state.strokes = event.detail.strokes;
});
surface.addEventListener("locklearn-drawing-changed", (event) => {
  state.changeEvents += 1;
  state.strokes = event.detail.strokes;
});
document.body.append(surface);
