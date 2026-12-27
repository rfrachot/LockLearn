/**
 * The Home Assistant sidebar button. The property names and the event are
 * frontend internals (`ha-menu-button`), so everything about them stays here.
 */
export interface SidebarState {
  dockedSidebar?: string;
  kioskMode?: boolean;
}

/** True when Home Assistant hides its sidebar and expects the panel to open it. */
export function needsHaMenuButton(
  narrow: boolean | undefined,
  hass: SidebarState | undefined,
): boolean {
  if (hass === undefined || hass.kioskMode === true) return false;
  return narrow === true || hass.dockedSidebar === "always_hidden";
}

export function toggleHaMenu(source: EventTarget): void {
  source.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: true, composed: true }));
}
