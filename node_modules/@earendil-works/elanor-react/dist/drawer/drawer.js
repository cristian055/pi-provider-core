import { jsx } from 'react/jsx-runtime';
import { Drawer } from '@base-ui/react/drawer';
import { mergeClassName } from '../utils/class-names.js';
import styles from './drawer.module.css.js';

/** Renders `data-variant`. */ function DrawerBackdrop({ ref, variant = 'default', className, ...props }) {
    return /*#__PURE__*/ jsx(Drawer.Backdrop, {
        ...props,
        ref: ref,
        "data-variant": variant,
        className: mergeClassName(styles.backdrop, className)
    });
}
function DrawerViewport({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Drawer.Viewport, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.viewport, className)
    });
}
function DrawerPopup({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Drawer.Popup, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.popup, className)
    });
}
function DrawerTitle({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Drawer.Title, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.title, className)
    });
}
function DrawerDescription({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Drawer.Description, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.description, className)
    });
}

export { DrawerBackdrop, DrawerDescription, DrawerPopup, DrawerTitle, DrawerViewport };
