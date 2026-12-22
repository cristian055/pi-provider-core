import { type PointerEvent } from 'react';
/** The box that draws the visible fill: the element itself, or its `::before`. */
export type TouchPressFill = 'root' | '::before';
export interface TouchPressOptions {
    readonly fill: TouchPressFill;
}
/**
 * Whether a finger is on the element, for at least `semantic.duration.press` so a quick tap shows.
 * Spread `onPointerDown` on it. Ignores mouse and pen, presses React bubbles in from a portal,
 * presses on a nested button or link or on content that scrolls, and presses while text in the
 * element has the focus. A press on a nested button or link also clears the scales below, so the
 * element doesn't grow while that control's menu is open. Only the pressing finger ends a press; a
 * new press replaces it.
 *
 * Each press sets `--touch-press-scale`, which widens `fill` by `semantic.dimension.travel.press`
 * at each side, and `--touch-press-scale-in`, which narrows it by as much. Under
 * `@media (pointer: coarse)`, give the root `scale: var(--semantic-number-scale-rest)` with
 * `movement.release`, and, inside `:where()`, the pressed, enabled root
 * `scale: var(--touch-press-scale)` (or `-in`) with `movement.press`. Use `scale`, not
 * `transform`, so a transform of yours stays.
 */
export declare function useTouchPress({ fill }: TouchPressOptions): {
    touchPressed: boolean;
    onPointerDown: (event: PointerEvent<HTMLElement>) => void;
};
