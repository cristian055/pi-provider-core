import { type FocusEvent, type RefObject } from 'react';
/**
 * Opens or closes `element` between two heights in px: call the returned `start(from, to)`, then
 * change `open`. `max-block-size` moves with `semantic.transition.movement.disclosure`, read from
 * the element's computed style, so it's instant when a person prefers reduced motion. While it
 * closes, the page follows `anchor`, such as the Show less button, so it stays under the pointer.
 * A change of `open` without `start` doesn't move.
 */
export declare function useDisclosure(element: RefObject<HTMLElement | null>, anchor: RefObject<HTMLElement | null>, open: boolean): (from: number, to: number) => void;
/**
 * Opens a cut element when the focus moves to something past its cut, which would stay invisible,
 * and scrolls that into view. Call it from the cut element's `onFocus` while it's cut. It opens at
 * once, without the movement.
 */
export declare function revealFocusPastCut(event: FocusEvent<HTMLElement>, expand: () => void): void;
