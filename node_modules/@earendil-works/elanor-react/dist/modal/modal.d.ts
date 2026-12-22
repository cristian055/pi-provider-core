import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import type { HTMLAttributes, Ref } from 'react';
export type { DialogRootProps as ModalRootProps, DialogRootActions as ModalRootActions, DialogRootChangeEventReason as ModalRootChangeEventReason, DialogRootChangeEventDetails as ModalRootChangeEventDetails, DialogTriggerProps as ModalTriggerProps, DialogTriggerState as ModalTriggerState, DialogPortalProps as ModalPortalProps, DialogPopupState as ModalPopupState, DialogBackdropState as ModalBackdropState, DialogCloseProps as ModalCloseProps, DialogCloseState as ModalCloseState, DialogViewportState as ModalViewportState, } from '@base-ui/react/dialog';
export type ModalHandle<Payload = unknown> = BaseDialog.Handle<Payload>;
export type ModalBackdropVariant = 'default' | 'blur';
export interface ModalBackdropProps extends BaseDialog.Backdrop.Props {
    /** `blur` blurs the page behind the backdrop. */
    readonly variant?: ModalBackdropVariant | undefined;
}
export type ModalViewportProps = BaseDialog.Viewport.Props;
export type ModalPopupProps = BaseDialog.Popup.Props;
export type ModalTitleProps = BaseDialog.Title.Props;
export type ModalDescriptionProps = BaseDialog.Description.Props;
/** Renders `data-variant`. */
export declare function ModalBackdrop({ ref, variant, className, ...props }: ModalBackdropProps): import("react").JSX.Element;
export declare function ModalViewport({ ref, className, ...props }: ModalViewportProps): import("react").JSX.Element;
export declare function ModalPopup({ ref, className, ...props }: ModalPopupProps): import("react").JSX.Element;
export declare function ModalTitle({ ref, className, ...props }: ModalTitleProps): import("react").JSX.Element;
export declare function ModalDescription({ ref, className, ...props }: ModalDescriptionProps): import("react").JSX.Element;
export interface ModalBodyProps extends HTMLAttributes<HTMLDivElement> {
    readonly ref?: Ref<HTMLDivElement> | undefined;
}
export declare function ModalBody({ ref, className, ...props }: ModalBodyProps): import("react").JSX.Element;
export interface ModalActionsProps extends HTMLAttributes<HTMLDivElement> {
    readonly ref?: Ref<HTMLDivElement> | undefined;
}
export declare function ModalActions({ ref, className, ...props }: ModalActionsProps): import("react").JSX.Element;
