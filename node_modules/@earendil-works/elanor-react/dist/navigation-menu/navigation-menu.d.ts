import { NavigationMenu as BaseNavigationMenu } from '@base-ui/react/navigation-menu';
export type { NavigationMenuRootState, NavigationMenuRootActions, NavigationMenuRootChangeEventReason, NavigationMenuRootChangeEventDetails, NavigationMenuTriggerState, NavigationMenuPortalProps, NavigationMenuPositionerState, NavigationMenuListState, NavigationMenuContentState, NavigationMenuPopupState, NavigationMenuLinkState, NavigationMenuIconState, } from '@base-ui/react/navigation-menu';
export interface NavigationMenuRootProps<Value = any> extends Omit<BaseNavigationMenu.Root.Props<Value>, 'orientation'> {
    /** Only horizontal is supported. */
    readonly orientation?: 'horizontal';
}
export type NavigationMenuListProps = BaseNavigationMenu.List.Props;
export type NavigationMenuItemProps = BaseNavigationMenu.Item.Props;
export type NavigationMenuLinkProps = BaseNavigationMenu.Link.Props;
export type NavigationMenuTriggerProps = BaseNavigationMenu.Trigger.Props;
export type NavigationMenuIconProps = BaseNavigationMenu.Icon.Props;
export type NavigationMenuPopupProps = BaseNavigationMenu.Popup.Props;
export type NavigationMenuContentProps = BaseNavigationMenu.Content.Props;
export declare function NavigationMenuRoot<Value = any>({ ref, ...props }: NavigationMenuRootProps<Value>): import("react").JSX.Element;
export declare function NavigationMenuList({ ref, className, ...props }: NavigationMenuListProps): import("react").JSX.Element;
export declare function NavigationMenuItem({ ref, className, ...props }: NavigationMenuItemProps): import("react").JSX.Element;
export declare function NavigationMenuLink({ ref, className, ...props }: NavigationMenuLinkProps): import("react").JSX.Element;
export declare function NavigationMenuTrigger({ ref, className, ...props }: NavigationMenuTriggerProps): import("react").JSX.Element;
export declare function NavigationMenuIcon({ ref, className, children, ...props }: NavigationMenuIconProps): import("react").JSX.Element;
export type NavigationMenuPositionerProps = BaseNavigationMenu.Positioner.Props;
export type NavigationMenuViewportProps = BaseNavigationMenu.Viewport.Props;
export declare function NavigationMenuPositioner({ ref, className, ...props }: NavigationMenuPositionerProps): import("react").JSX.Element;
export declare function NavigationMenuViewport({ ref, className, ...props }: NavigationMenuViewportProps): import("react").JSX.Element;
export declare function NavigationMenuPopup({ ref, className, ...props }: NavigationMenuPopupProps): import("react").JSX.Element;
export declare function NavigationMenuContent({ ref, className, ...props }: NavigationMenuContentProps): import("react").JSX.Element;
