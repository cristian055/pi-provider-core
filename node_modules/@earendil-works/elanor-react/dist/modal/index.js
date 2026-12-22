import { Dialog } from '@base-ui/react/dialog';
export { ModalActions as Actions, ModalBackdrop as Backdrop, ModalBody as Body, ModalDescription as Description, ModalPopup as Popup, ModalTitle as Title, ModalViewport as Viewport } from './modal.js';
export { ModalStaticClose as StaticClose, ModalStaticDescription as StaticDescription, ModalStaticPopup as StaticPopup, ModalStaticRoot as StaticRoot, ModalStaticTitle as StaticTitle, ModalStaticTrigger as StaticTrigger } from './modal-static.js';

const Root = Dialog.Root;
const Trigger = Dialog.Trigger;
const Portal = Dialog.Portal;
const Close = Dialog.Close;
const createHandle = Dialog.createHandle;

export { Close, Portal, Root, Trigger, createHandle };
