import { jsx } from 'react/jsx-runtime';
import { createElement } from 'react';
import { classes } from '../utils/class-names.js';
import styles from './empty-state.module.css.js';

function EmptyStateRoot({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("div", {
        ...props,
        ref: ref,
        className: classes(styles.root, className)
    });
}
function EmptyStateIllustration({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("div", {
        ...props,
        ref: ref,
        className: classes(styles.illustration, className)
    });
}
function EmptyStateBody({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("div", {
        ...props,
        ref: ref,
        className: classes(styles.body, className)
    });
}
function EmptyStateCopy({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("div", {
        ...props,
        ref: ref,
        className: classes(styles.copy, className)
    });
}
function EmptyStateTitle({ ref, level, className, ...props }) {
    return /*#__PURE__*/ createElement(`h${level}`, {
        ...props,
        ref,
        className: classes(styles.title, className)
    });
}
function EmptyStateDescription({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("p", {
        ...props,
        ref: ref,
        className: classes(styles.description, className)
    });
}
function EmptyStateActions({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("div", {
        ...props,
        ref: ref,
        className: classes(styles.actions, className)
    });
}

export { EmptyStateActions, EmptyStateBody, EmptyStateCopy, EmptyStateDescription, EmptyStateIllustration, EmptyStateRoot, EmptyStateTitle };
