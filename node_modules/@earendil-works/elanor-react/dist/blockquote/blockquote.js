import { jsx } from 'react/jsx-runtime';
import { classes } from '../utils/class-names.js';
import styles from './blockquote.module.css.js';

/** A quotation set apart from the surrounding text. Put `Text` and other blocks inside. */ function Blockquote({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("blockquote", {
        ...props,
        ref: ref,
        className: classes(styles.root, className)
    });
}

export { Blockquote };
