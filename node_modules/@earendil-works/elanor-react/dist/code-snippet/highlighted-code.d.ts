/** A run of code in one color. Shiki's and Highlights' tokens match this shape. */
export interface CodeToken {
    readonly content: string;
    readonly color?: string | undefined;
}
/** Highlighted code: the tokens of each line, from one theme. */
export type HighlightedLines = readonly (readonly CodeToken[])[];
/**
 * Highlights code in the browser. Resolves to null for code it can't highlight, such as an unknown
 * language. Create it once, outside components: a new function highlights again.
 */
export type CodeHighlighter = (code: string, language: string) => Promise<HighlightedLines | null>;
export interface HighlightedCodeProps {
    readonly lines: HighlightedLines;
}
/** Renders highlighted lines inside a `CodeSnippet`, on the server or in the browser. */
export declare function HighlightedCode({ lines }: HighlightedCodeProps): import("react").JSX.Element[];
/**
 * Highlights code after the component mounts. Returns undefined until the lines are ready, on the
 * server, and for code the highlighter can't highlight; show the plain code then. Failures are
 * reported, and the code stays plain.
 */
export declare function useHighlightedCode(code: string, language: string, highlighter: CodeHighlighter): HighlightedLines | undefined;
