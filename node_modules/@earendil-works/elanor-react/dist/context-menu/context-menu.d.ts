import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu';
export type { ContextMenuRootProps, ContextMenuRootActions, ContextMenuRootChangeEventReason, ContextMenuRootChangeEventDetails, ContextMenuTriggerState, ContextMenuPortalProps, ContextMenuPositionerProps, ContextMenuPositionerState, } from '@base-ui/react/context-menu';
export type ContextMenuTriggerProps = BaseContextMenu.Trigger.Props;
/**
 * The area that opens the menu on right click or long press. On touch screens, a long press
 * opens the menu instead of selecting the area's text.
 */
export declare function ContextMenuTrigger({ ref, className, onContextMenu, onTouchStart, ...props }: ContextMenuTriggerProps): import("react").JSX.Element;
