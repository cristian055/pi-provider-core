import type { HTMLAttributes, ReactNode, Ref } from 'react';
export type CodeSnippetVariant = 'block' | 'line';
export interface CodeSnippetProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
    readonly ref?: Ref<HTMLDivElement> | undefined;
    /** The code, rendered inside `<pre><code>`. */
    readonly children?: ReactNode;
    /** Controls such as `CopyButton`. They stay in place as the code scrolls. */
    readonly actions?: ReactNode;
    /** Fades the edges where more code is out of view. Off by default. */
    readonly fade?: boolean | undefined;
    /** Use `line` for a single command beside a button. Defaults to `block`. */
    readonly variant?: CodeSnippetVariant;
}
/**
 * Long lines scroll left to right. The outer `div` carries `data-code-snippet` for spacing in Prose.
 */
export declare function CodeSnippet({ ref, children, actions, fade, variant, className, ...props }: CodeSnippetProps): import("react").JSX.Element;
