import { jsx } from 'react/jsx-runtime';
import { Popover } from '@base-ui/react/popover';
import { mergeClassName } from '../utils/class-names.js';
import styles from './popover.module.css.js';

function PopoverPopup({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Popover.Popup, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.popup, className)
    });
}
function PopoverTitle({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Popover.Title, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.title, className)
    });
}
function PopoverDescription({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Popover.Description, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.description, className)
    });
}

export { PopoverDescription, PopoverPopup, PopoverTitle };
