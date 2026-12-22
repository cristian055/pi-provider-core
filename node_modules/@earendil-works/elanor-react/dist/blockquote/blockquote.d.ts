import type { BlockquoteHTMLAttributes, Ref } from 'react';
export interface BlockquoteProps extends BlockquoteHTMLAttributes<HTMLQuoteElement> {
    readonly ref?: Ref<HTMLQuoteElement> | undefined;
}
/** A quotation set apart from the surrounding text. Put `Text` and other blocks inside. */
export declare function Blockquote({ ref, className, ...props }: BlockquoteProps): import("react").JSX.Element;
