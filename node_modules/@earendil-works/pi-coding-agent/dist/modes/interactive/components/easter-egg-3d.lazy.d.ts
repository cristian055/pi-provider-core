import { type TUI } from "@earendil-works/pi-tui";
/** Plays the 3D pi logo, lifting off the header logo whose top-left cell is at `column`, `row`. */
export declare function playPiLogo3d(tui: TUI, column: number, row: number): void;
/**
 * Plays the Pi → Radius morph. Its sign-up offer calls `onLogin`; without `onLogin` it makes no offer. Returns false
 * when it cannot play, also while an overlay is open, so a one-time intro can wait for a later start.
 */
export declare function playRadius3d(tui: TUI, onLogin: (() => void) | undefined): boolean;
/** Plays the 3D Armin. Returns false when it cannot play, so the caller can fall back to the inline version. */
export declare function playArmin3d(tui: TUI): boolean;
//# sourceMappingURL=easter-egg-3d.lazy.d.ts.map