import { jsx } from 'react/jsx-runtime';
import { classes } from '../utils/class-names.js';
import styles from './stack.module.css.js';

const gapClasses = {
    xxSmall: styles.gapXxs,
    xSmall: styles.gapXs,
    small: styles.gapSm,
    medium: undefined,
    large: styles.gapLg,
    xLarge: styles.gapXl,
    auto: styles.gapAuto
};
const alignClasses = {
    start: undefined,
    center: styles.alignCenter,
    end: styles.alignEnd,
    stretch: styles.alignStretch
};
function Stack({ ref, direction = 'column', gap = 'medium', align = 'start', wrap = 'nowrap', className, ...props }) {
    return /*#__PURE__*/ jsx("div", {
        ...props,
        ref: ref,
        className: classes(styles.root, direction === 'row' && styles.row, gapClasses[gap], alignClasses[align], wrap === 'wrap' && styles.wrap, className)
    });
}

export { Stack };
