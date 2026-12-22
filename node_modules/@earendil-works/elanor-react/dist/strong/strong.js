import { jsx } from 'react/jsx-runtime';
import { classes } from '../utils/class-names.js';
import styles from './strong.module.css.js';

/** Text of strong importance within running text. */ function Strong({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("strong", {
        ...props,
        ref: ref,
        className: classes(styles.root, className)
    });
}

export { Strong };
