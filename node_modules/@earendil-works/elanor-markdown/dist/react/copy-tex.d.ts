import type { ClipboardEvent } from 'react';
/**
 * Copies a selection with formulas in it, each formula in the plain text as its TeX with its
 * delimiters (`data-tex`: `$…$` in a line, `$$…$$` on its own) and the blocks on their own lines.
 * The HTML keeps the formulas as drawn. A selection that starts or ends inside a formula takes the
 * whole formula, as KaTeX's copy-tex does. Without a formula, the browser copies as it does.
 */
export declare function copyFormulasAsTex(event: ClipboardEvent<HTMLElement>): void;
