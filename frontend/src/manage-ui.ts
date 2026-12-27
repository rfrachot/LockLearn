import { css } from "lit";

import { sessionStyles } from "./session-ui";

/**
 * Look shared by the management screens and Sources (UX-R.6). Buttons stay native:
 * a shadow root button cannot submit a form.
 */
export const manageStyles = css`
  ${sessionStyles}

  :host {
    max-width: 960px;
  }
  .grid,
  .target-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr));
    align-items: start;
    gap: var(--ll-space-4);
  }
  .card {
    box-sizing: border-box;
    min-width: 0;
    padding: var(--ll-space-5);
    border: 1px solid var(--ll-line);
    border-radius: var(--ll-radius-card);
    background: var(--ll-surface);
    overflow-wrap: anywhere;
  }
  .card > * + *,
  .section-body > * + * {
    margin-top: var(--ll-space-3);
  }
  .card > details:first-child {
    padding-top: 0;
    border-top: 0;
  }
  .intro {
    display: grid;
    gap: var(--ll-space-3);
    justify-items: start;
  }
  h2 {
    font-size: var(--ll-text-lead);
  }
  .form-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));
    align-items: start;
    gap: var(--ll-space-4);
  }
  .form-grid > .hours,
  .form-grid > .actions,
  .form-grid > .scope-state,
  .form-grid > .scope-actions {
    grid-column: 1 / -1;
  }
  form label:not(.check-row) {
    display: grid;
    gap: 6px;
    min-width: 0;
    color: var(--ll-muted);
    font-size: var(--ll-text-small);
  }
  select[multiple] {
    min-height: 96px;
  }
  button {
    min-height: 48px;
    padding: var(--ll-space-2) 20px;
    border: 1px solid var(--ll-edge);
    border-radius: var(--ll-radius-control);
    color: var(--ll-text);
    background: var(--ll-raised);
    font: 700 var(--ll-text-body) / 1.2 var(--ll-font-ui);
    overflow-wrap: anywhere;
    cursor: pointer;
  }
  button.primary {
    border-color: transparent;
    color: var(--ll-on-lamp);
    background: var(--ll-lamp);
  }
  button.danger {
    border-color: var(--ll-ko);
    color: var(--ll-ko);
  }
  button:disabled {
    opacity: 0.55;
    cursor: default;
  }
  .check-row {
    display: flex;
    align-items: center;
    gap: var(--ll-space-3);
    min-height: 48px;
    cursor: pointer;
  }
  .meta {
    color: var(--ll-muted);
    font-size: var(--ll-text-small);
    line-height: 1.5;
  }
  .scope-state {
    color: var(--ll-muted);
    font-size: var(--ll-text-small);
  }
  .scope-state.is-error,
  .warning {
    color: var(--ll-ko);
  }
  /* Nothing to save: no button, and no empty line. */
  .scope-actions:not(.is-dirty),
  .scope-state:empty {
    display: none;
  }
  .scope-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ll-space-3);
  }
  .track-form,
  .target-card {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ll-space-3);
  }
  .target-card {
    padding-top: var(--ll-space-4);
    border-top: 1px solid var(--ll-line);
  }
  .section-body {
    padding: var(--ll-space-2) 0 var(--ll-space-3);
  }
  .warning {
    padding: var(--ll-space-3) var(--ll-space-4);
    border: 1px solid var(--ll-ko);
    border-radius: var(--ll-radius-control);
    background: var(--ll-raised);
    line-height: 1.5;
  }
  .warning dl,
  .warning h3 {
    color: var(--ll-text);
  }
  .rows {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .rows > li {
    padding-block: var(--ll-space-3);
    line-height: 1.5;
  }
  .rows > li + li {
    border-top: 1px solid var(--ll-line);
  }
  .member {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--ll-space-3);
  }
  a {
    color: var(--ll-lamp-text);
  }
  @media (max-width: 600px) {
    .card {
      padding: var(--ll-space-4);
    }
    .actions button,
    .scope-actions button {
      width: 100%;
    }
    .member {
      grid-template-columns: minmax(0, 1fr);
    }
    .scope-actions.is-dirty {
      position: sticky;
      bottom: var(--ll-bottom-inset, 0px);
      z-index: 10;
      margin-inline: calc(-1 * var(--ll-space-4));
      padding: var(--ll-space-3) var(--ll-space-4);
      border-top: 1px solid var(--ll-line);
      background: var(--ll-surface);
    }
  }
`;
