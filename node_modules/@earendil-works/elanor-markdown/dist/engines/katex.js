import { mathEngine } from './math.js';
/**
 * The largest size, in ems, that a formula can ask for, such as with `\rule` or `\kern`; larger
 * sizes shrink to it. A formula sits in a line of text or a column.
 */
export const katexMaxSize = 20;
/**
 * The most macro expansions in one formula. A formula past it, such as a macro that doubles
 * itself, stays as its TeX. KaTeX's own default, set here so it holds.
 */
export const katexMaxExpand = 1000;
/**
 * A math engine drawing with KaTeX, which `load` loads when a formula first needs it, such as
 * `() => import('katex').then((module) => module.default)`. TeX that KaTeX can't parse stays as
 * written, as does a formula with a command that reaches outside it, such as `\href`; any other
 * error is reported. Load KaTeX's CSS on the page: `katex/dist/katex.min.css`.
 */
export function katexMath(load, options) {
    return mathEngine(async () => {
        const katex = await load();
        return (tex, layout) => {
            // KaTeX draws an untrusted command's name in red; the formula stays as its TeX instead.
            let reachesOutside = false;
            const trust = () => {
                reachesOutside = true;
                return false;
            };
            try {
                const markup = katex.renderToString(tex, {
                    displayMode: layout === 'display',
                    output: 'htmlAndMathml',
                    throwOnError: true,
                    trust,
                    strict: 'ignore',
                    maxSize: katexMaxSize,
                    maxExpand: katexMaxExpand,
                });
                return reachesOutside ? null : markup;
            }
            catch (error) {
                if (error instanceof katex.ParseError)
                    return null;
                throw error;
            }
        };
    }, options);
}
