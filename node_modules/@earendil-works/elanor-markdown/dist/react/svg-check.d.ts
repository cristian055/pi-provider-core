/**
 * A drawing that passed the check, written again, with the ids that name and describe it: its
 * root's `aria-labelledby` and `aria-describedby`, prefixed. Or why it failed.
 */
export type CheckedSvg = {
    readonly svg: string;
    /** The drawing's `style` attributes, kept aside: `svg` marks each one's place. */
    readonly styles: readonly string[];
    readonly labelledBy: string | null;
    readonly describedBy: string | null;
    readonly risk: null;
} | {
    readonly svg: null;
    readonly risk: string;
};
/**
 * `svg` written again with `prefix` before each id and each reference to one, its links with
 * `rel="noopener noreferrer"`; or what in it could run or load something. It passes when it's still
 * markup alone: SVG elements from a list, no event handlers, links only to web and mail addresses,
 * references only within the drawing, and no CSS that loads anything. `prefix`: a letter, then
 * letters, digits, `_` and `-`, its own for each drawing on the page; or nothing, to check alone.
 */
export declare function checkedSvg(svg: string, prefix: string): CheckedSvg;
/** What in `svg` could run or load something, or `null` when `checkedSvg` passes it. */
export declare function svgRisk(svg: string): string | null;
