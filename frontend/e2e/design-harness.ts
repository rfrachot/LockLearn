import { LitElement, css, html } from "lit";
import { customElement, state } from "lit/decorators.js";

import { contentRendererStyles } from "../src/content-renderer";
import "../src/design-system";
import { installFonts } from "../src/fonts";
import { themeStyles } from "../src/theme";

/** Every shared component in every state, for the visual reference screenshots. */
@customElement("design-gallery")
export class DesignGallery extends LitElement {
  static styles = css`
    ${themeStyles}
    ${contentRendererStyles}
    :host {
      display: block;
      padding: var(--ll-space-5);
      color: var(--ll-text);
      background: var(--ll-ground);
      font: 400 var(--ll-text-body) / 1.5 var(--ll-font-ui);
      /* System fonts differ between machines: the gallery uses bundled ones. */
      --ll-font-ui: "LockLearn Display";
    }
    section {
      display: grid;
      gap: var(--ll-space-4);
      max-width: 720px;
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ll-space-3);
    }
    h1 {
      margin: 0;
      font: 700 var(--ll-text-hero) / 1.12 var(--ll-font-display);
    }
    .glyph .content-block {
      color: var(--ll-glyph);
      font-size: 5rem;
      line-height: 1.2;
    }
    p {
      margin: 0;
    }
    .muted {
      color: var(--ll-muted);
    }
  `;

  @state() private sheetOpen = false;
  @state() private current = "learn";
  @state() private presses = 0;

  protected render() {
    const items = ["home", "learn", "review", "play", "progress"].map((id) => ({
      id,
      label: id[0].toUpperCase() + id.slice(1),
    }));
    const navigate = (event: CustomEvent<{ id: string }>) => (this.current = event.detail.id);
    return html`<section>
      <h1>Réviser 12 cartes</h1>
      <p class="muted">Secondary text on the ground.</p>
      <div class="row">
        <ll-button variant="primary" @click=${() => (this.presses += 1)}>Primary</ll-button>
        <ll-button @click=${() => (this.sheetOpen = true)}>Open sheet</ll-button>
        <ll-button variant="quiet">Quiet</ll-button>
        <ll-button variant="primary" disabled @click=${() => (this.presses += 1)}>Disabled</ll-button>
      </div>
      <output>${this.presses}</output>
      <div class="row">
        <ll-chip>Neutral</ll-chip>
        <ll-chip tone="active">Due now</ll-chip>
        <ll-chip tone="ok">Correct</ll-chip>
        <ll-chip tone="ko">Wrong</ll-chip>
      </div>
      <ll-progress label="Daily goal" value="7" max="12"></ll-progress>
      <ll-progress label="Track" value="180" max="400"></ll-progress>
      <ll-card lit>
        <div class="glyph"><div class="content-block" lang="ja">あア山</div></div>
        <p>The single thing to do now.</p>
      </ll-card>
      <ll-card><p>A plain card.</p></ll-card>
      <ll-nav wide label="Wide" .items=${items} .current=${this.current} @ll-navigate=${navigate}></ll-nav>
      <ll-nav label="Phone" .items=${items} .current=${this.current} @ll-navigate=${navigate}></ll-nav>
      <ll-sheet
        heading="Sheet title"
        closeLabel="Close"
        ?open=${this.sheetOpen}
        @ll-close=${() => (this.sheetOpen = false)}
      >
        <p>Sheet content.</p>
      </ll-sheet>
    </section>`;
  }
}

installFonts();
document.body.append(document.createElement("design-gallery"));
