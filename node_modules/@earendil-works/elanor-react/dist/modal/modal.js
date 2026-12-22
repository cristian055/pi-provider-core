import { jsx } from 'react/jsx-runtime';
import { Dialog } from '@base-ui/react/dialog';
import { classes, mergeClassName } from '../utils/class-names.js';
import styles from './modal.module.css.js';

/** Renders `data-variant`. */ function ModalBackdrop({ ref, variant = 'default', className, ...props }) {
    return /*#__PURE__*/ jsx(Dialog.Backdrop, {
        ...props,
        ref: ref,
        "data-variant": variant,
        className: mergeClassName(styles.backdrop, className)
    });
}
function ModalViewport({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Dialog.Viewport, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.viewport, className)
    });
}
function ModalPopup({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Dialog.Popup, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.popup, className)
    });
}
function ModalTitle({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Dialog.Title, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.title, className)
    });
}
function ModalDescription({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Dialog.Description, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.description, className)
    });
}
function ModalBody({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("div", {
        ...props,
        ref: ref,
        className: classes(styles.body, className)
    });
}
function ModalActions({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("div", {
        ...props,
        ref: ref,
        className: classes(styles.actions, className)
    });
}

export { ModalActions, ModalBackdrop, ModalBody, ModalDescription, ModalPopup, ModalTitle, ModalViewport };
