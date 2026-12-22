import type { HTMLAttributes, TableHTMLAttributes, TdHTMLAttributes, ThHTMLAttributes, Ref } from 'react';
export interface TableContainerProps extends HTMLAttributes<HTMLDivElement> {
    /** The element that scrolls. */
    readonly ref?: Ref<HTMLDivElement> | undefined;
    /**
     * Fades the table out at each edge with more to scroll to, in browsers with scroll-driven
     * animations.
     */
    readonly fade?: boolean | undefined;
}
/** A `div` that scrolls wide tables sideways. It takes every prop and `ref`. */
export declare function TableContainer({ fade, className, ...props }: TableContainerProps): import("react").JSX.Element;
export interface TableRootProps extends TableHTMLAttributes<HTMLTableElement> {
    readonly ref?: Ref<HTMLTableElement> | undefined;
}
export declare function Table({ ref, className, ...props }: TableRootProps): import("react").JSX.Element;
export interface TableHeadProps extends HTMLAttributes<HTMLTableSectionElement> {
    readonly ref?: Ref<HTMLTableSectionElement> | undefined;
}
export declare function TableHead({ ref, ...props }: TableHeadProps): import("react").JSX.Element;
export interface TableBodyProps extends HTMLAttributes<HTMLTableSectionElement> {
    readonly ref?: Ref<HTMLTableSectionElement> | undefined;
}
export declare function TableBody({ ref, ...props }: TableBodyProps): import("react").JSX.Element;
export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
    readonly ref?: Ref<HTMLTableRowElement> | undefined;
    /**
     * Table edges taken by cells that span down from an earlier row with `rowSpan`. The row's first
     * or last cell on that edge then sits inside the table and keeps its inner padding.
     */
    readonly spannedEdges?: 'start' | 'end' | 'both' | undefined;
}
export declare function TableRow({ ref, spannedEdges, className, ...props }: TableRowProps): import("react").JSX.Element;
/**
 * How narrow a cell may get when the table is short of room; without one, the browser shares the
 * room by how much text each column has. `nowrap` keeps the text on one line. A number lets it
 * wrap, its lines no shorter than that many `ch` (the width of "0" in the body text). Give a
 * column's cells the same measure, its header cell too. A number takes the cell's `::before`: put
 * a label of your own on an element inside the cell.
 */
export type TableCellMeasure = 'nowrap' | number;
export interface TableHeaderCellProps extends Omit<ThHTMLAttributes<HTMLTableCellElement>, 'align'> {
    readonly ref?: Ref<HTMLTableCellElement> | undefined;
    /** Inline alignment of the header text. Match the column's cells. */
    readonly align?: 'start' | 'center' | 'end';
    /** How narrow the cell may get: `nowrap`, or its shortest line in `ch`. Renders `data-measure`. */
    readonly measure?: TableCellMeasure | undefined;
}
export declare function TableHeaderCell({ ref, align, measure, className, style, ...props }: TableHeaderCellProps): import("react").JSX.Element;
export interface TableCellProps extends Omit<TdHTMLAttributes<HTMLTableCellElement>, 'align'> {
    readonly ref?: Ref<HTMLTableCellElement> | undefined;
    /** Inline alignment of the cell content. Use `end` for numbers. */
    readonly align?: 'start' | 'center' | 'end';
    /** How narrow the cell may get: `nowrap`, or its shortest line in `ch`. Renders `data-measure`. */
    readonly measure?: TableCellMeasure | undefined;
}
export declare function TableCell({ ref, align, measure, className, style, ...props }: TableCellProps): import("react").JSX.Element;
export interface TableCellPrimaryProps extends HTMLAttributes<HTMLSpanElement> {
    readonly ref?: Ref<HTMLSpanElement> | undefined;
}
export declare function TableCellPrimary({ ref, className, ...props }: TableCellPrimaryProps): import("react").JSX.Element;
export interface TableCellSecondaryProps extends HTMLAttributes<HTMLSpanElement> {
    readonly ref?: Ref<HTMLSpanElement> | undefined;
}
export declare function TableCellSecondary({ ref, className, ...props }: TableCellSecondaryProps): import("react").JSX.Element;
