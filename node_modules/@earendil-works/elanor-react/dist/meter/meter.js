import { jsx } from 'react/jsx-runtime';
import { Meter } from '@base-ui/react/meter';
import { mergeClassName } from '../utils/class-names.js';
import styles from './meter.module.css.js';

function MeterRoot({ ref, semantic = 'neutral', className, ...props }) {
    return /*#__PURE__*/ jsx(Meter.Root, {
        ...props,
        ref: ref,
        "data-semantic": semantic,
        className: mergeClassName(styles.root, className)
    });
}
function MeterLabel({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Meter.Label, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.label, className)
    });
}
function MeterTrack({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Meter.Track, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.track, className)
    });
}
function MeterIndicator({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Meter.Indicator, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.indicator, className)
    });
}
function MeterValue({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Meter.Value, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.value, className)
    });
}

export { MeterIndicator, MeterLabel, MeterRoot, MeterTrack, MeterValue };
