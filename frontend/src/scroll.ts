/**
 * Shows the top of the screen again. Home Assistant or the page itself may be what
 * scrolls, so every scrolled ancestor is reset, through shadow roots.
 */
export function scrollToTop(from: Element): void {
  let node: Node | null = from;
  while (node !== null) {
    if (node instanceof Element && node.scrollTop > 0) node.scrollTop = 0;
    node =
      node instanceof ShadowRoot
        ? node.host
        : node instanceof Element && node.assignedSlot !== null
          ? node.assignedSlot
          : node.parentNode;
  }
  const page = globalThis.document?.scrollingElement;
  if (page) page.scrollTop = 0;
}
