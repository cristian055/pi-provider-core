import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import type { ComponentPropsWithRef } from 'react';
export type { TabsRootState, TabsRootChangeEventReason, TabsRootChangeEventDetails, TabsIndicatorState, TabsTabState, TabsPanelState, TabsListState, } from '@base-ui/react/tabs';
export interface TabsRootProps extends Omit<BaseTabs.Root.Props, 'orientation'> {
    /** Only horizontal is supported. */
    readonly orientation?: 'horizontal';
}
export type TabsListProps = BaseTabs.List.Props;
export type TabsTabProps = ComponentPropsWithRef<typeof BaseTabs.Tab>;
export type TabsIndicatorProps = BaseTabs.Indicator.Props;
export type TabsPanelProps = BaseTabs.Panel.Props;
export declare function TabsRoot({ ref, ...props }: TabsRootProps): import("react").JSX.Element;
export declare function TabsList({ ref, className, ...props }: TabsListProps): import("react").JSX.Element;
export declare function TabsTab({ ref, className, ...props }: TabsTabProps): import("react").JSX.Element;
export declare function TabsIndicator({ ref, className, ...props }: TabsIndicatorProps): import("react").JSX.Element;
export declare function TabsPanel({ ref, className, ...props }: TabsPanelProps): import("react").JSX.Element;
