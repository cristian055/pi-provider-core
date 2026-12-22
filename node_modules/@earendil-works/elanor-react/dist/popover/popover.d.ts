import { Popover as BasePopover } from '@base-ui/react/popover';
export type { PopoverRootProps, PopoverRootActions, PopoverRootChangeEventReason, PopoverRootChangeEventDetails, PopoverTriggerState, PopoverTriggerProps, PopoverPortalProps, PopoverPositionerState, PopoverPositionerProps, PopoverPopupState, PopoverCloseProps, } from '@base-ui/react/popover';
export type PopoverHandle<Payload = unknown> = BasePopover.Handle<Payload>;
export type PopoverPopupProps = BasePopover.Popup.Props;
export type PopoverTitleProps = BasePopover.Title.Props;
export type PopoverDescriptionProps = BasePopover.Description.Props;
export declare function PopoverPopup({ ref, className, ...props }: PopoverPopupProps): import("react").JSX.Element;
export declare function PopoverTitle({ ref, className, ...props }: PopoverTitleProps): import("react").JSX.Element;
export declare function PopoverDescription({ ref, className, ...props }: PopoverDescriptionProps): import("react").JSX.Element;
