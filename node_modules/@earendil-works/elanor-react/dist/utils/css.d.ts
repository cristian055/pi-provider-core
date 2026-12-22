/** A CSS time in ms. Bundlers such as esbuild and Lightning CSS minify `150ms` to `.15s`. */
export declare function durationMs(value: string): number;
/** A CSS length in px, `em` against `style`'s font size. Other units and `calc()` give 0. */
export declare function lengthPx(value: string, style: CSSStyleDeclaration): number;
