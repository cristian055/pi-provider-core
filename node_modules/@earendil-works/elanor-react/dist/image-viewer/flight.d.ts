/** The element, whatever it shows, if a picture can fly from or into it: in the page, on screen. */
export declare function landing(element: Element | null | undefined): Element | null;
export declare function placeholderOf(element: Element | null): string | undefined;
/** Without an element, removes the far end, so the stylesheet's "a little smaller" applies. */
export declare function aim(slot: HTMLElement, flight: HTMLElement, thumbnail: Element | null): void;
/** The element if focus can return to it. It may be off screen: focusing scrolls it into view. */
export declare function focusable(element: Element | null | undefined): HTMLElement | null;
