import { jsx } from 'react/jsx-runtime';
import { useRender } from '@base-ui/react/use-render';
import { useContext, createContext } from 'react';
import { classes } from '../utils/class-names.js';
import styles from './grid.module.css.js';

const breakpoints = [
    'base',
    'xSmall',
    'small',
    'medium',
    'large',
    'xLarge'
];
// Only track counts travel through context. CSS owns all width-dependent layout.
const GridContext = /* @__PURE__ */ /*#__PURE__*/ createContext(null);
function useTrackCounts() {
    const counts = useContext(GridContext);
    if (!counts) throw new Error('Grid.Item and Grid.Subgrid must be inside Grid.Root.');
    return counts;
}
// Gives every breakpoint a value: a record key applies until the next key, from `initial`.
function resolveBreakpoints(value, initial) {
    let current = typeof value === 'object' ? initial : value;
    // SAFETY: the loop below assigns every breakpoint before the record is read.
    const resolved = {};
    for (const breakpoint of breakpoints){
        if (typeof value === 'object') current = value[breakpoint] ?? current;
        resolved[breakpoint] = current;
    }
    return resolved;
}
function resolveSpans(span, counts) {
    const values = resolveBreakpoints(span, 'full');
    const spans = {};
    const tracks = {};
    for (const breakpoint of breakpoints){
        const current = values[breakpoint];
        if (current !== 'full' && (!Number.isInteger(current) || current < 1 || current > 12)) {
            throw new RangeError('Grid spans must be an integer from 1 to 12, or "full".');
        }
        tracks[breakpoint] = current === 'full' ? counts[breakpoint] : Math.min(current, counts[breakpoint]);
        spans[breakpoint] = current === 'full' ? 'full' : tracks[breakpoint];
    }
    return {
        spans,
        tracks
    };
}
// Span rules set `grid-column-start: span N`, so a start is written as the end line; `-1` is the
// row's end.
function resolveEnds(start, spans, tracks, counts) {
    const starts = resolveBreakpoints(start, 'auto');
    // SAFETY: the loop below assigns every breakpoint before the record is read.
    const ends = {};
    for (const breakpoint of breakpoints){
        const current = starts[breakpoint];
        if (current !== 'auto' && current !== 'end' && (!Number.isInteger(current) || current < 1 || current > 12)) {
            throw new RangeError('Grid starts must be an integer from 1 to 12, "auto", or "end".');
        }
        if (current === 'auto' || spans[breakpoint] === 'full') {
            ends[breakpoint] = undefined;
            continue;
        }
        const end = current === 'end' ? -1 : current + tracks[breakpoint];
        // Starts that would overflow the row move back until the item ends on its last line.
        ends[breakpoint] = end > counts[breakpoint] ? -1 : end;
    }
    return ends;
}
function endAttributes(ends) {
    return {
        'data-end-base': ends.base,
        'data-end-x-small': ends.xSmall,
        'data-end-small': ends.small,
        'data-end-medium': ends.medium,
        'data-end-large': ends.large,
        'data-end-x-large': ends.xLarge
    };
}
function spanAttributes(spans) {
    return {
        'data-span-base': spans.base,
        'data-span-x-small': spans.xSmall,
        'data-span-small': spans.small,
        'data-span-medium': spans.medium,
        'data-span-large': spans.large,
        'data-span-x-large': spans.xLarge
    };
}
function GridRoot({ ref, columns = 12, gap = 'medium', render, className, ...props }) {
    if (!Number.isInteger(columns) || columns < 1 || columns > 12) {
        throw new RangeError('Grid columns must be an integer from 1 to 12.');
    }
    const element = useRender({
        defaultTagName: 'div',
        render,
        ref,
        props: {
            ...props,
            className: classes(styles.root, className),
            'data-columns': columns,
            'data-gap': gap
        }
    });
    const counts = {
        base: columns,
        xSmall: columns,
        small: columns,
        medium: columns,
        large: columns,
        xLarge: columns
    };
    return /*#__PURE__*/ jsx(GridContext.Provider, {
        value: counts,
        children: element
    });
}
function GridItem({ ref, span = 'full', start = 'auto', render, className, ...props }) {
    const counts = useTrackCounts();
    const { spans, tracks } = resolveSpans(span, counts);
    return useRender({
        defaultTagName: 'div',
        render,
        ref,
        props: {
            ...props,
            ...spanAttributes(spans),
            ...endAttributes(resolveEnds(start, spans, tracks, counts)),
            className: classes(styles.item, className)
        }
    });
}
function GridSubgrid({ ref, span = 'full', start = 'auto', render, className, ...props }) {
    const counts = useTrackCounts();
    const { spans, tracks } = resolveSpans(span, counts);
    const element = useRender({
        defaultTagName: 'div',
        render,
        ref,
        props: {
            ...props,
            ...spanAttributes(spans),
            ...endAttributes(resolveEnds(start, spans, tracks, counts)),
            className: classes(styles.item, styles.subgrid, className)
        }
    });
    return /*#__PURE__*/ jsx(GridContext.Provider, {
        value: tracks,
        children: element
    });
}

export { GridItem, GridRoot, GridSubgrid };
