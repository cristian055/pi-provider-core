import { loadedOnce } from './once.js';
/**
 * A math engine that loads its renderer with `load` when a formula first needs one, such as by
 * importing KaTeX. It keeps the renderer, so later formulas draw at once, also on mount; a load
 * that failed is tried again by the next formula. It keeps no drawings: drawing again costs less
 * than keeping them.
 */
export function mathEngine(load, options) {
    const renderer = loadedOnce(load);
    return {
        draw: async (tex, layout) => (await renderer.get())(tex, layout),
        peek: (tex, layout) => renderer.now()?.(tex, layout),
        trustedTypesPolicy: options?.trustedTypesPolicy,
    };
}
