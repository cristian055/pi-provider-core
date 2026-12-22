import { jsx } from 'react/jsx-runtime';
import { Heading } from '../heading/heading.js';
import { Text } from '../text/text.js';
import { classes } from '../utils/class-names.js';
import styles from './page-header.module.css.js';

function PageHeaderRoot({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("header", {
        ...props,
        ref: ref,
        className: classes(styles.header, className)
    });
}
function PageHeaderRow({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("div", {
        ...props,
        ref: ref,
        className: classes(styles.headerRow, className)
    });
}
function PageHeaderTitle({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Heading, {
        ...props,
        ref: ref,
        size: 1,
        className: classes(styles.title, className)
    });
}
function PageHeaderDescription({ ref, ...props }) {
    return /*#__PURE__*/ jsx(Text, {
        ...props,
        ref: ref
    });
}
function PageHeaderActions({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("div", {
        ...props,
        ref: ref,
        className: classes(styles.actions, className)
    });
}

export { PageHeaderActions, PageHeaderDescription, PageHeaderRoot, PageHeaderRow, PageHeaderTitle };
