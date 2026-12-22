import { jsx } from 'react/jsx-runtime';
import { GridRoot, GridItem } from '../grid/grid.js';
import { Separator } from '../separator/separator.js';
import { classes, mergeClassName } from '../utils/class-names.js';
import styles from './section.module.css.js';

function SectionRoot({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("section", {
        ...props,
        ref: ref,
        className: classes(styles.section, className)
    });
}
function SectionContent({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("div", {
        ...props,
        ref: ref,
        className: classes(styles.content, className)
    });
}
function SectionSeparator({ ref, span = 'full', ...props }) {
    // Resolve stateful classes in Separator, not in Grid's render-element prop merge.
    return /*#__PURE__*/ jsx(GridRoot, {
        children: /*#__PURE__*/ jsx(GridItem, {
            span: span,
            ref: ref,
            render: (gridProps)=>/*#__PURE__*/ jsx(Separator, {
                    ...gridProps,
                    ...props,
                    orientation: "horizontal",
                    className: mergeClassName(gridProps.className, props.className)
                })
        })
    });
}

export { SectionContent, SectionRoot, SectionSeparator };
