import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
export type { TooltipProviderProps, TooltipRootProps, TooltipRootActions, TooltipRootChangeEventReason, TooltipRootChangeEventDetails, TooltipTriggerProps, TooltipTriggerState, TooltipPortalProps, TooltipPositionerState, TooltipPopupState, } from '@base-ui/react/tooltip';
export type TooltipHandle<Payload = unknown> = BaseTooltip.Handle<Payload>;
export type TooltipPositionerProps = BaseTooltip.Positioner.Props;
export type TooltipPopupProps = BaseTooltip.Popup.Props;
/** The default `sideOffset` keeps the tooltip clear of its trigger's focus ring. */
export declare function TooltipPositioner({ ref, sideOffset, ...props }: TooltipPositionerProps): import("react").JSX.Element;
export declare function TooltipPopup({ ref, className, ...props }: TooltipPopupProps): import("react").JSX.Element;
