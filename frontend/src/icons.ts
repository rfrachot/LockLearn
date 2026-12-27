import { svg, type SVGTemplateResult, html, type TemplateResult } from "lit";

function icon(paths: SVGTemplateResult): TemplateResult {
  return html`<svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    ${paths}
  </svg>`;
}

/** Decorative icons drawn for LockLearn (mock-up C). The label is always text. */
export const ICONS = {
  home: icon(svg`<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>`),
  learn: icon(
    svg`<path d="M12 7v13M12 7c-2-2-5-2.5-8-2.5V17c3 0 6 .5 8 3 2-2.5 5-3 8-3V4.5C17 4.5 14 5 12 7z"/>`,
  ),
  review: icon(
    svg`<rect x="4" y="8" width="12" height="12" rx="2.5"/><path d="M8.5 4.5H17A2.5 2.5 0 0 1 19.5 7v8.5M7.5 14l2 2 3.5-4"/>`,
  ),
  play: icon(svg`<path d="M8 5.5v13l10.5-6.5z"/>`),
  progress: icon(svg`<path d="M5 20v-6M12 20V4M19 20v-9"/>`),
  manage: icon(
    svg`<path d="M4 8h8M18 8h2M4 16h2M12 16h8"/><circle cx="15" cy="8" r="2.5"/><circle cx="9" cy="16" r="2.5"/>`,
  ),
  close: icon(svg`<path d="M6 6l12 12M18 6 6 18"/>`),
  check: icon(svg`<path d="M5 12.5l4.5 4.5L19 7.5"/>`),
  menu: icon(svg`<path d="M4 7h16M4 12h16M4 17h16"/>`),
} as const;
