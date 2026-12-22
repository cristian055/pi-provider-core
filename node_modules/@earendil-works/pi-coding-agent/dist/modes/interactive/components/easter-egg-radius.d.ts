import type { Prism, Rgb } from "./easter-egg-3d.ts";
/**
 * The Pi → Radius morph for the 3D easter egg (see easter-egg-3d.ts): the ten blocks of the pi logo rearrange into
 * the Radius logo while the camera holds still.
 *
 * The view tilts to a three-quarter angle. The blue column stays and the coral row slides one cell right. The coral
 * corner slides right to where the swoop begins, and the blue and yellow blocks beside it arc onto it there,
 * turquoise where they overlap, until all three meet in one turquoise block. That block bends in place into the
 * swoop; the last yellow block turns 45 degrees and stretches into the leg. The view turns back to the front. No block
 * ever splits or doubles, so each can be followed from start to end.
 *
 * It also times the captions the easter egg shows below the finished logo (radiusCaptions).
 *
 * Geometry is in logo cells: the logo is 4 x 4 cells with its top-left corner at (0, 0).
 */
/** The pi logo's three colors and the swoop's turquoise. */
export interface RadiusColors {
    coral: Rgb;
    blue: Rgb;
    yellow: Rgb;
    teal: Rgb;
}
/** The morph at one time: its blocks as prisms in model space, and the view's tilt. */
export interface RadiusFrame {
    prisms: Prism[];
    yaw: number;
    pitch: number;
}
/** Seconds from the easter egg's start until the morph has finished on the Radius logo. */
export declare const RADIUS_DURATION: number;
/**
 * A line of text over the morph at one time. `reveal` runs from 0 to 1 while the text decodes out of braille dust;
 * `alpha` fades it in or out.
 */
export type RadiusCaption = {
    kind: "title" | "sign-up" | "hint";
    reveal: number;
    alpha: number;
} | {
    kind: "feature";
    text: string;
    reveal: number;
    alpha: number;
};
/** What Radius adds, from the Radius announcement. The captions show one at a time, in this order, then repeat. */
export declare const RADIUS_FEATURES: readonly string[];
/** Text in the features that the easter egg draws in rainbow colors. */
export declare const RADIUS_RAINBOW = "free usage";
/** The captions at `time` seconds since the easter egg started. `signUp` adds the sign-up offer. */
export declare function radiusCaptions(time: number, signUp: boolean): RadiusCaption[];
/** The morph at `time` seconds since the easter egg started. */
export declare function radiusFrame(time: number, colors: RadiusColors): RadiusFrame;
//# sourceMappingURL=easter-egg-radius.d.ts.map