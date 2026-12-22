import type { AnchorHTMLAttributes, Ref } from 'react';
export type LinkVariant = 'default' | 'inherit';
export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
    readonly ref?: Ref<HTMLAnchorElement> | undefined;
    /**
     * `inherit` takes the color and type of the text around it, keeps the underline and turns
     * `semantic.color.text.primary` under the pointer. For a link in quieter text, such as metadata or
     * a caption.
     */
    readonly variant?: LinkVariant | undefined;
}
/** Renders `data-variant`. */
export declare function Link({ ref, variant, className, children, ...props }: LinkProps): import("react").JSX.Element;
