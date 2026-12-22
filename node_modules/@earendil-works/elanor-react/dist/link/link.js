import { jsx } from 'react/jsx-runtime';
import { classes } from '../utils/class-names.js';
import styles from './link.module.css.js';

/** Renders `data-variant`. */ function Link({ ref, variant = 'default', className, children, ...props }) {
    return /*#__PURE__*/ jsx("a", {
        ...props,
        ref: ref,
        "data-variant": variant,
        className: classes(styles.root, className),
        children: children
    });
}

export { Link };
