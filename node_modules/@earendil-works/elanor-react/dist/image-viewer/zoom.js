// How far the viewer zooms, after pmndrs/pine's lightbox. A scale is a multiple of the picture's
// fitted size, its size at rest, so 1 is "fit" and the readout shows it as 100%.
/**
 * Whether a person can zoom with the mouse, the trackpad, the keyboard and the zoom buttons:
 * `"off"`, or the most it zooms. A touch screen's pinch zooms either way.
 */ /** The steps of Zoom in and Zoom out. */ const LADDER = [
    0.5,
    0.75,
    1,
    1.5,
    2,
    3,
    4,
    6
];
/** Scales this close are the same step. */ const EPSILON = 0.01;
/**
 * `fitted` is the fitted size over the picture's own size. With `"off"`, the pinch's limits from
 * before there was a zoom option.
 */ function zoomLimits(zoom, fitted) {
    if (zoom === 'off') return {
        min: 1,
        max: 4,
        double: 2
    };
    const max = zoom.max ?? Math.max(6, 4 / fitted);
    return {
        min: 0.5,
        max,
        double: Math.min(max, 2.5)
    };
}
/** The next step of the ladder up or down from `scale`, within the limits. */ function stepZoom(scale, limits, direction) {
    const steps = [
        limits.min,
        ...LADDER.filter((step)=>step > limits.min && step < limits.max),
        limits.max
    ];
    const next = direction === 1 ? steps.find((step)=>step > scale + EPSILON) : [
        ...steps
    ].reverse().find((step)=>step < scale - EPSILON);
    return next ?? (direction === 1 ? limits.max : limits.min);
}
const isFit = (scale)=>Math.abs(scale - 1) < EPSILON;
/** A wheel's turn in px, its lines and pages as long as browsers scroll them. */ function wheelDelta(event) {
    const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? 100 : 1;
    return {
        x: event.deltaX * unit,
        y: event.deltaY * unit
    };
}
/** The zoom of a wheel's turn of `deltaY` px, capped: a mouse wheel's notch, a pinch's step. */ function wheelFactor(deltaY) {
    return Math.exp(-Math.max(-35, Math.min(35, deltaY)) * 0.01);
}

export { isFit, stepZoom, wheelDelta, wheelFactor, zoomLimits };
