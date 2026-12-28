import { css, html, LitElement, nothing } from "lit";
import { property, query, state } from "lit/decorators.js";

import { languageFallback, translate, type TranslationKey } from "./i18n";
import { ICONS } from "./icons";
import type { HomeAssistantLike } from "./protocol";

const ASSET_PATH = "/api/locklearn/asset/";
/** Long enough to open the page and load the picture, too short to be shared. */
const SIGNATURE_SECONDS = 300;

let access: HomeAssistantLike | undefined;

/** The panel gives its connection once; blocks are rendered by plain functions. */
export function setAssetAccess(hass: HomeAssistantLike | undefined): void {
  access = hass;
}

/**
 * Address of a Pack picture for this user. Home Assistant signs it, because an
 * `<img>` cannot send a token, and the backend still checks who is asking.
 */
export async function signedAssetPath(assetId: string): Promise<string | undefined> {
  if (access === undefined) return undefined;
  const signed = await access.callWS<{ path: string }>({
    type: "auth/sign_path",
    path: `${ASSET_PATH}${encodeURIComponent(assetId)}`,
    expires: SIGNATURE_SECONDS,
  });
  // Only this view may be shown, whatever the answer says.
  return signed.path.startsWith(ASSET_PATH) ? signed.path : undefined;
}

function label(key: TranslationKey, name = ""): string {
  const language = access?.locale?.language ?? access?.language ?? "en";
  return translate(languageFallback(language), key).replace("{name}", () => name);
}

/** A picture of a Pack. Pressing it shows it on the whole screen, twice as large if needed. */
export class LockLearnAssetImage extends LitElement {
  @property({ attribute: "asset-id" }) assetId = "";
  @property() alt = "";
  @state() private address?: string;
  @state() private failed = false;
  @state() private zoomed = false;
  @state() private large = false;
  @query("dialog") private dialog?: HTMLDialogElement;

  static styles = css`
    :host {
      display: block;
      margin-block: 0.5em;
    }
    img {
      display: block;
      max-width: 100%;
      max-height: 60vh;
      margin-inline: auto;
      border-radius: var(--ll-radius-control);
      background: #fff;
    }
    button {
      display: block;
      margin-inline: auto;
      padding: 0;
      border: 0;
      border-radius: var(--ll-radius-control);
      color: inherit;
      background: none;
      cursor: zoom-in;
    }
    button:focus-visible {
      outline: var(--ll-focus-width, 3px) solid var(--ll-lamp-text);
      outline-offset: 3px;
    }
    dialog {
      box-sizing: border-box;
      width: 100vw;
      max-width: none;
      height: 100dvh;
      max-height: none;
      padding: 0;
      border: 0;
      background: #fff;
    }
    .frame {
      box-sizing: border-box;
      width: 100%;
      height: 100%;
      overflow: auto;
    }
    .frame button {
      width: 100%;
      min-height: 100%;
    }
    .frame img {
      width: 100%;
      height: 100dvh;
      max-height: none;
      object-fit: contain;
    }
    .frame.large button {
      width: 250%;
      cursor: zoom-out;
    }
    .frame.large img {
      max-width: none;
      height: auto;
    }
    .close {
      position: fixed;
      inset-block-start: max(12px, env(safe-area-inset-top));
      inset-inline-end: max(12px, env(safe-area-inset-right));
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      border: 1px solid #555;
      color: #111;
      background: #fff;
      cursor: pointer;
    }
    p {
      margin: 0;
      color: var(--ll-muted);
    }
  `;

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (changed.has("assetId")) void this.sign(this.assetId);
  }

  private async sign(assetId: string): Promise<void> {
    this.address = undefined;
    this.failed = false;
    if (assetId === "") return;
    let address: string | undefined;
    try {
      address = await signedAssetPath(assetId);
    } catch {
      address = undefined;
    }
    // Another card may have been shown in the meantime.
    if (assetId !== this.assetId) return;
    this.address = address;
    this.failed = address === undefined;
  }

  protected render() {
    // The description stands in for a picture that cannot be read.
    if (this.failed) return this.alt === "" ? nothing : html`<p>${this.alt}</p>`;
    if (this.address === undefined) return nothing;
    const picture = html`<img
      src=${this.address}
      alt=${this.alt}
      decoding="async"
      @error=${() => {
        this.failed = true;
      }}
    />`;
    return html`<button
        type="button"
        aria-haspopup="dialog"
        aria-label=${label("image.zoom", this.alt)}
        @click=${this.zoom}
      >
        ${picture}
      </button>
      <dialog aria-label=${this.alt} @close=${() => (this.zoomed = false)}>
        ${this.zoomed
          ? html`<div class="frame ${this.large ? "large" : ""}">
                <button type="button" aria-label=${this.alt} aria-pressed=${this.large ? "true" : "false"} @click=${() => (this.large = !this.large)}>
                  ${picture}
                </button>
              </div>
              <button type="button" class="close" aria-label=${label("image.close")} @click=${() => this.dialog?.close()}>
                ${ICONS.close}
              </button>`
          : nothing}
      </dialog>`;
  }

  private async zoom(): Promise<void> {
    this.large = false;
    this.zoomed = true;
    await this.updateComplete;
    this.dialog?.showModal();
  }
}

if (globalThis.customElements !== undefined && !customElements.get("ll-asset-image")) {
  customElements.define("ll-asset-image", LockLearnAssetImage);
}
