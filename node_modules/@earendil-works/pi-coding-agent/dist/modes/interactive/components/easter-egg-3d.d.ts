import { type Component, type TUI, type TuiMouseEvent, type TuiMouseEventResult } from "@earendil-works/pi-tui";
import { type RadiusColors } from "./easter-egg-radius.ts";
/**
 * Fullscreen 3D easter eggs: the pi logo (header logo click), Armin (/arminsayshi), and the Pi → Radius morph
 * (/radius). All are bitmaps built from one block per pixel. The current screen dissolves into braille dust while
 * the model plays in the center. Leaving plays the same timeline backwards, so the screen reassembles.
 *
 * The pi logo and Armin spin while their blocks play a sliding puzzle. The morph holds the camera still at a
 * three-quarter view while the pi logo's blocks rearrange into the Radius logo (see easter-egg-radius.ts). Its
 * captions decode out of braille dust below the finished logo: "Radius extends your Pi", Radius's features one
 * at a time, "enter to sign up" unless Radius is already signed in,
 * and last the hint to leave. Where it offers sign-up, Enter or a click anywhere closes the easter egg at once and
 * starts the login, also before the offer shows; elsewhere both leave.
 *
 * The pi logo lifts off the header, flies to the center, and grows; the dust spreads out from the header logo.
 * Armin and the morph grow out of a speck at the center; the dust spreads out from the center.
 *
 * The blocks are drawn per braille dot: boxes by ray casting, the morph's prisms by scan conversion, into one depth
 * buffer. A braille cell holds 2x4 roughly square dots, so one pixel of a half-block bitmap is exactly 2x2 dots,
 * and the header logo (4x2 cells) is 8x8 dots when it lifts off.
 */
export type Rgb = readonly [number, number, number];
/** A block extruded from an outline in the x-y plane: front and back faces at `z` ± DEPTH / 2, one wall per edge. */
export interface Prism {
    outline: ReadonlyArray<readonly [number, number]>;
    z: number;
    color: Rgb;
}
/** Grid position of a block: column and row in the bitmap, and layer (-1, 0, 1) in depth. */
type Cell3 = readonly [number, number, number];
/** A bitmap built from one block per foreground pixel, and how its blocks move once it has flown in. */
interface Model {
    /** Bitmap size in pixels. */
    columns: number;
    rows: number;
    /** Camera distance from the model's center, in pixels. */
    cameraDistance: number;
    /** Farthest distance of any block corner from the center, with blocks on the outer depth layers. */
    radius: number;
    /** Largest share of the screen width the model covers. */
    widthShare: number;
    /** Largest share of the rows between the text rows that the model's farthest reach covers. */
    heightShare: number;
    /**
     * Top-left cell of the model's half-block rendering on screen. The model lifts off from there and replaces it.
     * Undefined to grow out of the center.
     */
    origin: {
        column: number;
        row: number;
    } | undefined;
    /** Rows kept free of the model at the top and bottom of the screen, for text. */
    textRows: {
        top: number;
        bottom: number;
    };
    motion: Motion;
}
/**
 * How the blocks move. A puzzle model spins while blocks slide around and back home, until it is dismissed. The
 * Radius morph plays once, with a still camera, and holds the Radius logo.
 */
type Motion = PuzzleMotion | RadiusMotion;
interface RadiusMotion {
    kind: "radius-morph";
    colors: RadiusColors;
    /** Runs `/login radius`, once the easter egg has closed. Undefined when Radius is signed in: no offer shows. */
    onLogin: (() => void) | undefined;
}
interface PuzzleMotion {
    kind: "puzzle";
    blocks: Array<{
        home: Cell3;
        color: Rgb;
    }>;
    /** Number of blocks the puzzle moves per step, given a random number from 0 to 1. */
    puzzleMoves: (random: number) => number;
}
/**
 * Which easter egg to play. The pi logo lifts off the header logo, whose top-left cell is at `column`, `row`.
 */
export type EasterEgg3d = {
    kind: "pi-logo";
    column: number;
    row: number;
} | {
    kind: "armin";
} | {
    kind: "radius";
    onLogin: (() => void) | undefined;
};
/**
 * Show the animation as a fullscreen overlay until it is dismissed. The overlay takes focus and mouse input and
 * returns focus when hidden, so the rest of the UI keeps running underneath untouched.
 */
export declare function playEasterEgg3d(tui: TUI, screen: readonly string[], egg: EasterEgg3d): Promise<void>;
export declare class EasterEgg3dAnimation implements Component {
    private readonly tui;
    /** The screen to dissolve, as rendered lines. */
    private readonly screen;
    private readonly model;
    private readonly foreground;
    private readonly background;
    private readonly onDone;
    private readonly startTime;
    private lastRender;
    private timer;
    private exit;
    private shuffle;
    private screenWidth;
    private screenHeight;
    /** Star per cell index, or undefined. */
    private stars;
    private cells;
    private readonly ansiCache;
    private readonly raster;
    constructor(tui: TUI, screen: readonly string[], model: Model, colors: {
        foreground: Rgb;
        background: Rgb;
    }, onDone: () => void);
    /** Play the exit animation. A second call skips it. */
    close(): void;
    handleInput(data: string): void;
    handleMouse(event: TuiMouseEvent): TuiMouseEventResult;
    /**
     * Closes the easter egg at once and runs `/login radius`, at any time before leaving, where the easter egg offers
     * sign-up. Returns whether it did.
     */
    private startLogin;
    invalidate(): void;
    render(width: number): string[];
    private elapsed;
    private exitProgress;
    private finish;
    /** The spinning puzzle's pose at `time`, `progress` of the way to the center. */
    private spinPose;
    /** The Radius morph at `time`: its prisms, seen from the morph's still camera. */
    private morphScene;
    /** The puzzle's blocks, displaced from their places in the model by `offsets`. */
    private boxes;
    /** Each block's displacement from its place in the model at `time`, in grid units. */
    private blockOffsets;
    private flyProgress;
    private starAlpha;
    private hintAlpha;
    /** Where the model is drawn and how large, `progress` of the way from its start to the center. */
    private placement;
    /**
     * The Radius morph's captions at `time`, faded by `fade`, at the bottom: the title, the feature (one or two
     * rows), the sign-up offer, and the hint.
     */
    private captionLabels;
    /**
     * A centered label `reveal` of the way through decoding: settled characters, then a band of changing braille dust,
     * then blanks. Undefined while hidden or when it does not fit.
     */
    private decodedLabel;
    /** Color of character `index` of a rainbow text, flowing over time; darker on light backgrounds to stay legible. */
    private rainbow;
    /** Color of character `index` of "Radius": the logo's colors flow through it. */
    private shimmer;
    private hint;
    /** A sparse, deterministic starfield: one braille dot in about STAR_DENSITY of all cells. */
    private prepareStars;
    private prepareCells;
    private pack;
    private ansi;
}
export {};
//# sourceMappingURL=easter-egg-3d.d.ts.map