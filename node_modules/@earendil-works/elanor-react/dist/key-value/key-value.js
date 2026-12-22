import { jsx, jsxs } from 'react/jsx-runtime';
import { classes } from '../utils/class-names.js';
import styles from './key-value.module.css.js';

function KeyValueInline({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("dl", {
        ...props,
        ref: ref,
        className: classes(styles.inline, className)
    });
}
function KeyValueGrid({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("dl", {
        ...props,
        ref: ref,
        className: classes(styles.grid, className)
    });
}
function KeyValueKey({ ref, children, className, ...props }) {
    return /*#__PURE__*/ jsxs("dt", {
        ...props,
        ref: ref,
        className: classes(styles.key, className),
        children: [
            children,
            ":"
        ]
    });
}
function KeyValueValue({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("dd", {
        ...props,
        ref: ref,
        className: classes(styles.value, className)
    });
}

export { KeyValueGrid, KeyValueInline, KeyValueKey, KeyValueValue };
