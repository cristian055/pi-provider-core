import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible';
import { type AnchorHTMLAttributes, type HTMLAttributes, type ReactNode, type Ref } from 'react';
export type { CollapsibleRootState as SideNavigationCollapsibleState, CollapsibleRootChangeEventReason as SideNavigationCollapsibleChangeEventReason, CollapsibleRootChangeEventDetails as SideNavigationCollapsibleChangeEventDetails, CollapsibleTriggerState as SideNavigationCollapsibleTriggerState, CollapsiblePanelState as SideNavigationCollapsiblePanelState, } from '@base-ui/react/collapsible';
export type SideNavigationVariant = 'default' | 'compact';
export interface SideNavigationRootProps extends HTMLAttributes<HTMLElement> {
    readonly ref?: Ref<HTMLElement> | undefined;
    /**
     * `compact` shows only each link's icon or `compactContent`, with the label in a tooltip.
     * Every link then needs one of them.
     */
    readonly variant?: SideNavigationVariant;
}
export declare function SideNavigationRoot({ ref, variant, className, ...props }: SideNavigationRootProps): import("react").JSX.Element;
export interface SideNavigationGroupProps extends HTMLAttributes<HTMLDivElement> {
    readonly ref?: Ref<HTMLDivElement> | undefined;
}
export declare function SideNavigationGroup({ ref, className, ...props }: SideNavigationGroupProps): import("react").JSX.Element;
export interface SideNavigationGroupLabelProps extends HTMLAttributes<HTMLDivElement> {
    readonly ref?: Ref<HTMLDivElement> | undefined;
}
export declare function SideNavigationGroupLabel({ ref, className, ...props }: SideNavigationGroupLabelProps): import("react").JSX.Element;
export interface SideNavigationListProps extends HTMLAttributes<HTMLUListElement> {
    readonly ref?: Ref<HTMLUListElement> | undefined;
}
export declare function SideNavigationList({ ref, className, ...props }: SideNavigationListProps): import("react").JSX.Element;
export interface SideNavigationItemProps extends HTMLAttributes<HTMLLIElement> {
    readonly ref?: Ref<HTMLLIElement> | undefined;
}
export declare function SideNavigationItem({ ref, className, ...props }: SideNavigationItemProps): import("react").JSX.Element;
export interface SideNavigationLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
    readonly ref?: Ref<HTMLAnchorElement> | undefined;
    /**
     * Marks the current page and sets `aria-current="page"`. A router link that sets
     * `aria-current="page"` itself marks the current page without it.
     */
    readonly active?: boolean;
    /** Decorative icon before the label. */
    readonly iconStart?: ReactNode;
    /** Decorative icon after the label. */
    readonly iconEnd?: ReactNode;
    /** Decorative content shown instead of the icon in compact navigation, such as initials. */
    readonly compactContent?: ReactNode;
}
export declare function SideNavigationLink({ ref, active, iconStart, iconEnd, compactContent, children, className, ...props }: SideNavigationLinkProps): import("react").JSX.Element;
export type SideNavigationCollapsibleProps = BaseCollapsible.Root.Props;
/**
 * A section of links that opens and closes. Put a `CollapsibleTrigger` and a `CollapsiblePanel`
 * with a `List` inside, in an `Item`. Pass `defaultOpen` to the section that contains the current
 * page, or control it with `open` and `onOpenChange`.
 */
export declare function SideNavigationCollapsible({ ref, className, ...props }: SideNavigationCollapsibleProps): import("react").JSX.Element;
export type SideNavigationCollapsibleTriggerProps = BaseCollapsible.Trigger.Props;
/** The section's title, a button styled like a link with a chevron at the end. */
export declare function SideNavigationCollapsibleTrigger({ ref, children, className, ...props }: SideNavigationCollapsibleTriggerProps): import("react").JSX.Element;
export type SideNavigationCollapsiblePanelProps = BaseCollapsible.Panel.Props;
/**
 * The section's links. It grows and shrinks to its measured height. Closed panels stay in the
 * document by default (`keepMounted`), so their links are part of the page's HTML.
 */
export declare function SideNavigationCollapsiblePanel({ ref, keepMounted, className, ...props }: SideNavigationCollapsiblePanelProps): import("react").JSX.Element;
