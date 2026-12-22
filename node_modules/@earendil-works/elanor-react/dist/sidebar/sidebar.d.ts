import { Toggle } from '@base-ui/react/toggle';
import { useRender } from '@base-ui/react/use-render';
import { type ReactNode } from 'react';
export type SidebarState = {
    readonly collapsed: boolean;
};
export type SidebarChangeEventDetails = Toggle.ChangeEventDetails;
export type SidebarChangeEventReason = Toggle.ChangeEventReason;
export type SidebarTriggerState = Toggle.State;
export interface SidebarRootProps extends Omit<useRender.ComponentProps<'div', SidebarState>, 'children'> {
    /** Collapsed state, when controlled. */
    readonly collapsed?: boolean;
    /** Initial collapsed state, when uncontrolled. */
    readonly defaultCollapsed?: boolean;
    /** Called when the trigger toggles the sidebar. `details.cancel()` keeps the current state. */
    readonly onCollapsedChange?: (collapsed: boolean, details: SidebarChangeEventDetails) => void;
    /** Regions, or a function that receives `{collapsed}` and returns them. */
    readonly children?: ReactNode | ((state: SidebarState) => ReactNode);
}
export declare function SidebarRoot({ ref, collapsed: controlledCollapsed, defaultCollapsed, onCollapsedChange, children, render, className, ...props }: SidebarRootProps): import("react").JSX.Element;
export interface SidebarTriggerProps extends Omit<Toggle.Props, 'pressed' | 'defaultPressed' | 'onPressedChange'> {
}
export declare function SidebarTrigger({ ref, className, children, 'aria-label': label, ...props }: SidebarTriggerProps): import("react").JSX.Element;
export interface SidebarHeaderProps extends useRender.ComponentProps<'div', SidebarState> {
}
export declare function SidebarHeader({ ref, render, className, ...props }: SidebarHeaderProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface SidebarContentProps extends useRender.ComponentProps<'div', SidebarState> {
}
export declare function SidebarContent({ ref, render, className, children, ...props }: SidebarContentProps): import("react").JSX.Element;
export interface SidebarFooterProps extends useRender.ComponentProps<'div', SidebarState> {
}
export declare function SidebarFooter({ ref, render, className, ...props }: SidebarFooterProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
