import { createElement } from 'react';
import { classes } from '../utils/class-names.js';
import styles from './heading.module.css.js';

function Heading({ ref, level, variant = 'app', size = 6, className, ...props }) {
    return /*#__PURE__*/ createElement(`h${level}`, {
        ...props,
        ref,
        className: classes(styles.heading, styles[`${variant}${size === 'display' ? 'Display' : size}`], className)
    });
}

export { Heading };
