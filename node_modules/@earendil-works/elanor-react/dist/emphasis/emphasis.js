import { jsx } from 'react/jsx-runtime';
import { classes } from '../utils/class-names.js';
import styles from './emphasis.module.css.js';

/** Stressed emphasis within running text. */ function Emphasis({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("em", {
        ...props,
        ref: ref,
        className: classes(styles.root, className)
    });
}

export { Emphasis };
