import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible';
import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { type AnchorHTMLAttributes, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode, type Ref } from 'react';
export interface TopNavigationMenuProps extends Omit<BaseDialog.Root.Props, 'modal' | 'disablePointerDismissal'> {
    /** The panel shown each time the menu opens. */
    readonly defaultPanel: string;
}
/**
 * The top navigation's menu for narrow screens: a `MenuTrigger` in the bar opens a `MenuPopup`
 * below it, with `MenuPanel`s that slide to nested sections. Built on Base UI's Dialog, without
 * modality: the bar's other controls stay usable, and clicking them leaves the menu open.
 * Renders no element.
 */
export declare function TopNavigationMenu({ defaultPanel, actionsRef, onOpenChangeComplete, ...props }: TopNavigationMenuProps): import("react").JSX.Element;
export interface TopNavigationMenuTriggerProps extends Omit<BaseDialog.Trigger.Props, 'children'> {
    /** The accessible name, such as "Navigation menu". */
    readonly 'aria-label': string;
}
/** The menu button: the menu icon, which turns into the close icon while the menu is open. */
export declare function TopNavigationMenuTrigger({ ref, className, ...props }: TopNavigationMenuTriggerProps): import("react").JSX.Element;
export interface TopNavigationMenuPopupProps extends Omit<BaseDialog.Popup.Props, 'children' | 'aria-label'> {
    /** The accessible name, such as "Navigation menu". */
    readonly 'aria-label': string;
    /** Where the menu renders; the document body by default. */
    readonly container?: BaseDialog.Portal.Props['container'];
    /** A `nav` with the panels, named like the navigation it replaces. */
    readonly children?: ReactNode;
}
/**
 * The open menu: it fills the window below the top navigation (`size.topNavigation`) and holds
 * the panels, which share its space and slide sideways.
 */
export declare function TopNavigationMenuPopup({ ref, container, className, ...props }: TopNavigationMenuPopupProps): import("react").JSX.Element;
type TopNavigationMenuPanelNesting = {
    readonly parent?: never;
    readonly backLabel?: never;
} | {
    /** The panel this one is nested in; a nested panel starts with a back button. */
    readonly parent: string;
    /** The back button's label, such as "Main menu". */
    readonly backLabel: string;
};
export type TopNavigationMenuPanelProps = HTMLAttributes<HTMLDivElement> & TopNavigationMenuPanelNesting & {
    readonly ref?: Ref<HTMLDivElement> | undefined;
    /** Identifies the panel for `MenuPanelTrigger`s and the menu's `defaultPanel`. */
    readonly panel: string;
};
/** A panel of items. One level of nesting. */
export declare function TopNavigationMenuPanel({ ref, panel, parent, backLabel, className, children, ...props }: TopNavigationMenuPanelProps): import("react").JSX.Element;
export interface TopNavigationMenuGroupProps extends HTMLAttributes<HTMLDivElement> {
    readonly ref?: Ref<HTMLDivElement> | undefined;
}
/**
 * Groups lists in a panel under a `MenuGroupLabel`, which names the group.
 * Every group needs exactly one label.
 */
export declare function TopNavigationMenuGroup({ ref, className, ...props }: TopNavigationMenuGroupProps): import("react").JSX.Element;
export interface TopNavigationMenuGroupLabelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'id'> {
    readonly ref?: Ref<HTMLDivElement> | undefined;
}
export declare function TopNavigationMenuGroupLabel({ ref, className, ...props }: TopNavigationMenuGroupLabelProps): import("react").JSX.Element;
export interface TopNavigationMenuListProps extends HTMLAttributes<HTMLUListElement> {
    readonly ref?: Ref<HTMLUListElement> | undefined;
}
export declare function TopNavigationMenuList({ ref, className, ...props }: TopNavigationMenuListProps): import("react").JSX.Element;
export interface TopNavigationMenuItemProps extends HTMLAttributes<HTMLLIElement> {
    readonly ref?: Ref<HTMLLIElement> | undefined;
}
export declare function TopNavigationMenuItem({ ref, className, ...props }: TopNavigationMenuItemProps): import("react").JSX.Element;
export interface TopNavigationMenuLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
    readonly ref?: Ref<HTMLAnchorElement> | undefined;
    /**
     * Marks the current page with `aria-current="page"`. Router links that set `aria-current`
     * themselves need no `active`.
     */
    readonly active?: boolean;
}
/**
 * A link in the menu. A plain click closes the menu. A click with a modifier key, such as one that
 * opens a new tab, leaves it open.
 */
export declare function TopNavigationMenuLink({ ref, active, href, children, className, onClick, ...props }: TopNavigationMenuLinkProps): import("react").JSX.Element;
export interface TopNavigationMenuPanelTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    readonly ref?: Ref<HTMLButtonElement> | undefined;
    /** The nested panel this item opens. */
    readonly panel: string;
    /** Marks the item as the section with the current page (`aria-current="true"`). */
    readonly active?: boolean;
}
/** An item that slides to a nested panel, marked with a chevron. */
export declare function TopNavigationMenuPanelTrigger({ ref, panel, active, className, children, onClick, ...props }: TopNavigationMenuPanelTriggerProps): import("react").JSX.Element;
export type TopNavigationMenuCollapsibleProps = BaseCollapsible.Root.Props;
/**
 * A section of links in a panel that opens and closes in place. Put a `MenuCollapsibleTrigger`
 * and a `MenuCollapsiblePanel` with a `MenuList` inside, in a `MenuItem`.
 */
export declare function TopNavigationMenuCollapsible({ ref, className, ...props }: TopNavigationMenuCollapsibleProps): import("react").JSX.Element;
export type TopNavigationMenuCollapsibleTriggerProps = BaseCollapsible.Trigger.Props;
/** The section's title, styled like a menu item with a chevron at the end. */
export declare function TopNavigationMenuCollapsibleTrigger({ ref, children, className, ...props }: TopNavigationMenuCollapsibleTriggerProps): import("react").JSX.Element;
export type TopNavigationMenuCollapsiblePanelProps = BaseCollapsible.Panel.Props;
/**
 * The section's links. It grows and shrinks to its measured height. Closed panels stay in the
 * document by default (`keepMounted`), so their links are part of the page's HTML.
 */
export declare function TopNavigationMenuCollapsiblePanel({ ref, keepMounted, className, ...props }: TopNavigationMenuCollapsiblePanelProps): import("react").JSX.Element;
export {};
