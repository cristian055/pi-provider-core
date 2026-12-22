import { jsxs, jsx } from 'react/jsx-runtime';
import { classes } from '../utils/class-names.js';
import styles from './selection-control-and-label.module.css.js';

function SelectionControlAndLabel({ ref, control, children, className, ...props }) {
    return /*#__PURE__*/ jsxs("label", {
        ...props,
        ref: ref,
        className: classes(styles.root, className),
        children: [
            /*#__PURE__*/ jsx("span", {
                className: styles.control,
                children: control
            }),
            /*#__PURE__*/ jsx("span", {
                className: styles.content,
                children: /*#__PURE__*/ jsx("span", {
                    className: styles.label,
                    children: children
                })
            })
        ]
    });
}

export { SelectionControlAndLabel };
