import { kept } from './kept.js';
/**
 * How many finished blocks a highlighter engine keeps by default: their colored lines weigh about
 * 68 KB for 30 lines with Shiki, so 64 weigh about 4 MB, and coloring one again takes about 4 ms.
 */
const highlightedBlocks = 64;
// The language's length first, so that no language and code give the key of another pair.
const codeKey = (code, language) => `${language.length}:${language}${code}`;
/**
 * A highlighter engine that colors with `highlighter` and keeps the lines of finished code, so a
 * block colored before shows its colors at once, also on mount. Each engine keeps its own: make one
 * for each app, or each request on a server.
 */
export function highlighterEngine(highlighter, options) {
    const colored = kept(options, highlightedBlocks);
    return {
        highlight: (code, language) => colored.get(codeKey(code, language), () => highlighter(code, language)),
        draft: highlighter,
        peek: (code, language) => colored.peek(codeKey(code, language)),
    };
}
