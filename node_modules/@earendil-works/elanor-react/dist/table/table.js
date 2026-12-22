import { jsx } from 'react/jsx-runtime';
import { classes } from '../utils/class-names.js';
import scroll from '../utils/native-scroll.module.css.js';
import styles from './table.module.css.js';

/** A `div` that scrolls wide tables sideways. It takes every prop and `ref`. */ function TableContainer({ fade, className, ...props }) {
    return /*#__PURE__*/ jsx("div", {
        ...props,
        "data-fade": fade ? '' : undefined,
        className: classes(scroll.viewport, styles.container, className)
    });
}
function Table({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("table", {
        ...props,
        ref: ref,
        className: classes(styles.table, className)
    });
}
function TableHead({ ref, ...props }) {
    return /*#__PURE__*/ jsx("thead", {
        ...props,
        ref: ref
    });
}
function TableBody({ ref, ...props }) {
    return /*#__PURE__*/ jsx("tbody", {
        ...props,
        ref: ref
    });
}
function TableRow({ ref, spannedEdges, className, ...props }) {
    return /*#__PURE__*/ jsx("tr", {
        ...props,
        ref: ref,
        "data-spanned-edges": spannedEdges,
        className: classes(styles.row, className)
    });
}
/** `data-measure` and, for a number, the minimum line length the stylesheet reads. */ function measureAttributes(measure, style) {
    if (measure === undefined || measure === 'nowrap') return {
        'data-measure': measure,
        style
    };
    const measured = {
        '--table-cell-measure': `${measure}ch`,
        ...style
    };
    return {
        'data-measure': measure,
        style: measured
    };
}
function TableHeaderCell({ ref, align = 'start', measure, className, style, ...props }) {
    return /*#__PURE__*/ jsx("th", {
        ...props,
        ...measureAttributes(measure, style),
        ref: ref,
        "data-align": align,
        className: classes(styles.cell, styles.headerCell, className)
    });
}
function TableCell({ ref, align = 'start', measure, className, style, ...props }) {
    return /*#__PURE__*/ jsx("td", {
        ...props,
        ...measureAttributes(measure, style),
        ref: ref,
        "data-align": align,
        className: classes(styles.cell, className)
    });
}
function TableCellPrimary({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("span", {
        ...props,
        ref: ref,
        className: classes(styles.primary, className)
    });
}
function TableCellSecondary({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("span", {
        ...props,
        ref: ref,
        className: classes(styles.secondary, className)
    });
}

export { Table, TableBody, TableCell, TableCellPrimary, TableCellSecondary, TableContainer, TableHead, TableHeaderCell, TableRow };
