import { diagramEngine } from './diagram.js';
import { loadedOnce } from './once.js';
const options = {
    fontSize: 14,
    linkSchemes: ['http', 'https', 'mailto'],
    images: false,
};
/**
 * A diagram engine drawing with Pele, which `load` loads when a diagram first needs it, such as
 * `() => import('pele/lazy')`. Pele loads each kind of diagram when one first needs it. A source
 * Pele can't draw stays as written; any other error is reported. Pele's CSS variables
 * (`--pele-fg`, …) color the drawing.
 */
export function peleDiagrams(load, kept) {
    const library = loadedOnce(load);
    return diagramEngine(async (source, { maxWidth }) => {
        const pele = await library.get();
        try {
            return (await pele.renderAsync(source, maxWidth === undefined ? options : { ...options, maxWidth })).svg;
        }
        catch (error) {
            if (error instanceof pele.PeleError)
                return null;
            throw error;
        }
    }, kept);
}
