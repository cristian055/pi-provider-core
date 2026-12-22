import type { AnchorHTMLAttributes, HTMLAttributes, Ref } from 'react';
export interface PaginationRootProps extends HTMLAttributes<HTMLElement> {
    readonly ref?: Ref<HTMLElement> | undefined;
    /** Position text before the links, such as "Page 2 of 5". */
    readonly summary?: string;
}
export declare function Pagination({ ref, summary, children, className, ...props }: PaginationRootProps): import("react").JSX.Element;
export interface PaginationLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
    readonly ref?: Ref<HTMLAnchorElement> | undefined;
    /** Removes `href` and the tab stop, such as for Previous on the first page. */
    readonly disabled?: boolean;
}
export declare function PaginationLink({ ref, disabled, className, children, tabIndex, href, onClick, onAuxClick, ...props }: PaginationLinkProps): import("react").JSX.Element;
export interface PaginationSeparatorProps extends HTMLAttributes<HTMLSpanElement> {
    readonly ref?: Ref<HTMLSpanElement> | undefined;
}
export declare function PaginationSeparator({ ref, className, children, ...props }: PaginationSeparatorProps): import("react").JSX.Element;
