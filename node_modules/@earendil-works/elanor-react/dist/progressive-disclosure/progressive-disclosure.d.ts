import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible';
export type { CollapsibleRootState as ProgressiveDisclosureRootState, CollapsibleRootChangeEventReason as ProgressiveDisclosureRootChangeEventReason, CollapsibleRootChangeEventDetails as ProgressiveDisclosureRootChangeEventDetails, CollapsibleTriggerState as ProgressiveDisclosureTriggerState, CollapsibleTriggerProps as ProgressiveDisclosureTriggerProps, CollapsiblePanelState as ProgressiveDisclosurePanelState, } from '@base-ui/react/collapsible';
export type ProgressiveDisclosureRootProps = BaseCollapsible.Root.Props;
export type ProgressiveDisclosurePanelProps = BaseCollapsible.Panel.Props;
export declare function ProgressiveDisclosureRoot({ ref, className, ...props }: ProgressiveDisclosureRootProps): import("react").JSX.Element;
export declare function ProgressiveDisclosurePanel({ ref, className, render, ...props }: ProgressiveDisclosurePanelProps): import("react").JSX.Element;
