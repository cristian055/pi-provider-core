import { Popover as BasePopover } from '@base-ui/react/popover';
import { useRender } from '@base-ui/react/use-render';
import { type AnchorHTMLAttributes, type HTMLAttributes, type ReactNode, type Ref } from 'react';
export interface TableOfContentsRootProps extends HTMLAttributes<HTMLElement> {
    readonly ref?: Ref<HTMLElement> | undefined;
}
/**
 * A `nav` named "Table of contents". Put a `List` of `Item`s inside, and an `Indicator` after it
 * to mark the active entry with a bar that moves.
 */
export declare function TableOfContents({ ref, className, ...props }: TableOfContentsRootProps): import("react").JSX.Element;
export interface TableOfContentsIndicatorProps extends useRender.ComponentProps<'span'> {
}
/**
 * A bar that marks the active entry and moves to the next one when `active` changes, like Tabs'
 * indicator. It measures the active link and sets `--active-entry-top` and
 * `--active-entry-height`; it stays hidden until it has measured, and the active entry draws its
 * own bar until then. Place it in Root, after the `List`.
 */
export declare function TableOfContentsIndicator({ ref, render, ...props }: TableOfContentsIndicatorProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface TableOfContentsListProps extends HTMLAttributes<HTMLOListElement> {
    readonly ref?: Ref<HTMLOListElement> | undefined;
}
/** The ordered list of entries, at the top and nested inside an `Item` after its `Link`. */
export declare function TableOfContentsList({ ref, className, ...props }: TableOfContentsListProps): import("react").JSX.Element;
export interface TableOfContentsItemProps extends HTMLAttributes<HTMLLIElement> {
    readonly ref?: Ref<HTMLLIElement> | undefined;
}
export declare function TableOfContentsItem({ ref, className, ...props }: TableOfContentsItemProps): import("react").JSX.Element;
export interface TableOfContentsLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
    readonly ref?: Ref<HTMLAnchorElement> | undefined;
    /** Marks the section in view and sets `aria-current="location"`. */
    readonly active?: boolean;
}
export declare function TableOfContentsLink({ ref, active, href, children, className, onClick, ...props }: TableOfContentsLinkProps): import("react").JSX.Element;
export interface TableOfContentsMenuProps extends useRender.ComponentProps<'div'> {
}
export declare function TableOfContentsMenu({ ref, render, children, ...props }: TableOfContentsMenuProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface TableOfContentsMenuTriggerProps extends Omit<BasePopover.Trigger.Props, 'children'> {
    /** The current section, shown in the trigger. */
    readonly children?: ReactNode;
    /** Read before the current section by assistive technology. */
    readonly label?: string;
}
/** Shows the current section and opens the list. */
export declare function TableOfContentsMenuTrigger({ ref, label, children, className, ...props }: TableOfContentsMenuTriggerProps): import("react").JSX.Element;
export interface TableOfContentsMenuPopupProps extends HTMLAttributes<HTMLElement> {
    readonly ref?: Ref<HTMLElement> | undefined;
    /** Accessible name of the popup and the list's `nav`. */
    readonly label?: string;
}
/** The sections, in a `nav` under the trigger. Put a `List` of `Item`s inside. */
export declare function TableOfContentsMenuPopup({ ref, label, children, className, ...props }: TableOfContentsMenuPopupProps): import("react").JSX.Element;
