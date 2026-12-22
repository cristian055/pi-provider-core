/**
 * Whether a person can zoom with the mouse, the trackpad, the keyboard and the zoom buttons:
 * `"off"`, or the most it zooms. A touch screen's pinch zooms either way.
 */
export type ImageViewerZoomOption = 'off' | {
    /**
     * The most it zooms, as a multiple of the fitted size. Defaults to 6, or to 4 times the
     * picture's own size where that's more.
     */
    readonly max?: number | undefined;
};
export interface Point {
    readonly x: number;
    readonly y: number;
}
export interface ZoomLimits {
    readonly min: number;
    readonly max: number;
    /** Where a double tap or a double click zooms to. */
    readonly double: number;
}
/**
 * `fitted` is the fitted size over the picture's own size. With `"off"`, the pinch's limits from
 * before there was a zoom option.
 */
export declare function zoomLimits(zoom: ImageViewerZoomOption, fitted: number): ZoomLimits;
/** The next step of the ladder up or down from `scale`, within the limits. */
export declare function stepZoom(scale: number, limits: ZoomLimits, direction: 1 | -1): number;
export declare const isFit: (scale: number) => boolean;
/** A wheel's turn in px, its lines and pages as long as browsers scroll them. */
export declare function wheelDelta(event: WheelEvent): Point;
/** The zoom of a wheel's turn of `deltaY` px, capped: a mouse wheel's notch, a pinch's step. */
export declare function wheelFactor(deltaY: number): number;
