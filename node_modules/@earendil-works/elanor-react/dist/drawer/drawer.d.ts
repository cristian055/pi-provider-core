import { Drawer as BaseDrawer } from '@base-ui/react/drawer';
export type { DrawerRootProps, DrawerRootActions, DrawerRootChangeEventReason, DrawerRootChangeEventDetails, DrawerRootSnapPointChangeEventReason, DrawerRootSnapPointChangeEventDetails, DrawerTriggerProps, DrawerTriggerState, DrawerPortalProps, DrawerCloseProps, DrawerCloseState, DrawerContentProps, DrawerVirtualKeyboardProviderProps, } from '@base-ui/react/drawer';
export type DrawerHandle<Payload = unknown> = BaseDrawer.Handle<Payload>;
export type DrawerSnapPoint = BaseDrawer.Root.SnapPoint;
export type DrawerBackdropVariant = 'default' | 'blur';
export interface DrawerBackdropProps extends BaseDrawer.Backdrop.Props {
    /** `blur` blurs the page behind the backdrop. */
    readonly variant?: DrawerBackdropVariant | undefined;
}
export type DrawerBackdropState = BaseDrawer.Backdrop.State;
/** Renders `data-variant`. */
export declare function DrawerBackdrop({ ref, variant, className, ...props }: DrawerBackdropProps): import("react").JSX.Element;
export type DrawerViewportProps = BaseDrawer.Viewport.Props;
export type DrawerViewportState = BaseDrawer.Viewport.State;
export declare function DrawerViewport({ ref, className, ...props }: DrawerViewportProps): import("react").JSX.Element;
export type DrawerPopupProps = BaseDrawer.Popup.Props;
export type DrawerPopupState = BaseDrawer.Popup.State;
export declare function DrawerPopup({ ref, className, ...props }: DrawerPopupProps): import("react").JSX.Element;
export type DrawerTitleProps = BaseDrawer.Title.Props;
export declare function DrawerTitle({ ref, className, ...props }: DrawerTitleProps): import("react").JSX.Element;
export type DrawerDescriptionProps = BaseDrawer.Description.Props;
export declare function DrawerDescription({ ref, className, ...props }: DrawerDescriptionProps): import("react").JSX.Element;
