/**
 * How deep block quotes and lists nest, together. Deeper ones show as text as written, markers
 * included. Answers nest three or four levels; marked's recursion overflows the stack at about a
 * thousand.
 */
export declare const maxNesting = 32;
/** How deep emphasis, links and strikethrough nest in one another. Past it, the rest is text. */
export declare const maxInlineNesting = 32;
/**
 * The most characters of one paragraph, heading or table cell read for emphasis, links and the
 * rest. A longer one is text as written: no answer has a paragraph this long.
 */
export declare const maxInlineLength = 100000;
/**
 * How deep raw HTML tags nest without an allowlist: Markdown's formatting tags (`<b>`, `<kbd>`, …).
 * Deeper tags are text.
 */
export declare const maxTagNesting = 8;
/**
 * How deep raw HTML tags nest with an allowlist, counted with those around them across quotes, lists
 * and emphasis. Deeper tags are text. A README's tables, lists and `<details>` nest past 8; 32 is
 * Markdown's own limit for quotes and lists, and for emphasis and links. A tag's layout takes the
 * same time at any depth, and React renders 32 elements around Markdown's 32 and 32 well within
 * the stack.
 */
export declare const maxHtmlNesting = 32;
/** The longest formula in a line, in characters between its delimiters. Longer, it's text. */
export declare const maxInlineFormulaLength = 2000;
/** The longest formula on lines of its own, in characters with its delimiters. Longer, it's text. */
export declare const maxDisplayFormulaLength = 4000;
/**
 * How far ahead in a paragraph a line opening a display formula (`$$`, `\[`) is looked for to end
 * it. Further on, the line stays in the paragraph.
 */
export declare const maxParagraphLookahead = 4000;
/**
 * The most characters of a block quote marked reads at once; a longer one goes on as another quote.
 * marked's block quote rule takes time in the square of a quote's lines when lines without `>`
 * continue it.
 */
export declare const maxQuoteLength = 10000;
/**
 * The longest web address found in text (GFM's autolinks) that becomes a link; a longer one is
 * text. marked trims an address's trailing punctuation one character at a time, each time searching
 * the whole address.
 */
export declare const maxAddressLength = 2048;
/**
 * The longest struck text, between its `~~`; longer, the `~~` are text. It bounds one search for a
 * closing `~~`, the search budget below a paragraph's searches together.
 */
export declare const maxStrikethroughLength = 2000;
/**
 * The longest emphasized text, between its `*` or `_`; longer, they're text. It bounds one search for
 * a closing delimiter, the search budget below a paragraph's searches together.
 */
export declare const maxEmphasisLength = 2000;
/**
 * How many characters the emphasis and strikethrough rules may search ahead in one paragraph, in
 * all: this many per character of the paragraph, plus `searchBudgetBase`. They search from every
 * opening delimiter for its closing one; past the budget, a paragraph's remaining openings are text,
 * so a paragraph of openings without closing ones takes time in proportion to its length.
 */
export declare const searchBudgetPerCharacter = 10;
export declare const searchBudgetBase = 100000;
/**
 * The longest part of an email address before its `@` (as RFC 5321 has it) found in text; a longer
 * address is text. marked looks for an `@` to the end of a run of characters an address may have,
 * at every stop in it.
 */
export declare const maxEmailLocalLength = 64;
/**
 * The longest mention or file reference, in characters after its `@`; longer, it's text. A path
 * longer than this is no file's.
 */
export declare const maxReferenceLength = 1024;
/**
 * The most columns of a table. A header and delimiter row with more are text as written. A row of a
 * table makes as many cells as the header has, so a short row stands for many cells.
 */
export declare const maxTableColumns = 64;
/**
 * The most cells of a table, its header's included. The rows past it are text as written: a table
 * of 64 columns has at most 311 rows below its header.
 */
export declare const maxTableCells = 20000;
