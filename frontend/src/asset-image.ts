import { css, html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";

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

export class LockLearnAssetImage extends LitElement {
  @property({ attribute: "asset-id" }) assetId = "";
  @property() alt = "";
  @state() private address?: string;
  @state() private failed = false;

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
    return html`<img
      src=${this.address}
      alt=${this.alt}
      decoding="async"
      @error=${() => {
        this.failed = true;
      }}
    />`;
  }
}

if (globalThis.customElements !== undefined && !customElements.get("ll-asset-image")) {
  customElements.define("ll-asset-image", LockLearnAssetImage);
}
