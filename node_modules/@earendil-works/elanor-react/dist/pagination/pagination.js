import { jsx, jsxs } from 'react/jsx-runtime';
import { classes } from '../utils/class-names.js';
import styles from './pagination.module.css.js';

function Pagination({ ref, summary, children, className, ...props }) {
    return /*#__PURE__*/ jsxs("nav", {
        ...props,
        ref: ref,
        "aria-label": props['aria-label'] ?? 'Pagination',
        className: classes(styles.root, className),
        children: [
            summary ? /*#__PURE__*/ jsx("span", {
                className: styles.summary,
                children: summary
            }) : null,
            /*#__PURE__*/ jsx("span", {
                className: styles.actions,
                children: children
            })
        ]
    });
}
function PaginationLink({ ref, disabled = false, className, children, tabIndex, href, onClick, onAuxClick, ...props }) {
    return /*#__PURE__*/ jsx("a", {
        ...props,
        ref: ref,
        href: disabled ? undefined : href,
        role: disabled ? 'link' : props.role,
        "aria-disabled": disabled || undefined,
        // Without `href`, the link has no default action and no tab stop.
        tabIndex: disabled ? undefined : tabIndex,
        onClick: disabled ? undefined : onClick,
        onAuxClick: disabled ? undefined : onAuxClick,
        className: classes(styles.link, className),
        children: children
    });
}
function PaginationSeparator({ ref, className, children = '|', ...props }) {
    return /*#__PURE__*/ jsx("span", {
        ...props,
        ref: ref,
        "aria-hidden": "true",
        className: classes(styles.separator, className),
        children: children
    });
}

export { Pagination, PaginationLink, PaginationSeparator };
