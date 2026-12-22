import { jsx } from 'react/jsx-runtime';
import { classes } from '../utils/class-names.js';
import styles from './page.module.css.js';

// Layout.Main owns the main landmark; Page groups content inside it.
function Page({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("div", {
        ...props,
        ref: ref,
        className: classes(styles.page, className)
    });
}

export { Page };
