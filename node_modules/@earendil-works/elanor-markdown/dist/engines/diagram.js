import { kept } from './kept.js';
/** How many drawings a diagram engine keeps by default: a drawing weighs about 4 KB, 256 about 1 MB. */
const keptDrawings = 256;
/** `fit` as the engine keys and draws it: its width in whole pixels, none for a width of none. */
function wholeFit(fit) {
    const width = fit?.maxWidth;
    return width === undefined || !(width >= 1) ? {} : { maxWidth: Math.floor(width) };
}
/**
 * A diagram engine that draws with `draw` and keeps its drawings, so a diagram drawn before shows
 * at once, also on mount. Each engine keeps its own: make one for each app, or each request on a
 * server.
 */
export function diagramEngine(draw, options) {
    const drawings = kept(options, keptDrawings);
    // The width, then a line break, which no width has: no width and source give another pair's key.
    return {
        draw: (source, fit) => {
            const whole = wholeFit(fit);
            return drawings.get(`${whole.maxWidth ?? ''}\n${source}`, () => draw(source, whole));
        },
        peek: (source, fit) => drawings.peek(`${wholeFit(fit).maxWidth ?? ''}\n${source}`),
        trustedTypesPolicy: options?.trustedTypesPolicy,
    };
}
