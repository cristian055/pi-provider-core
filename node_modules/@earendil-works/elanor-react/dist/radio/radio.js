import { jsx } from 'react/jsx-runtime';
import { Radio } from '@base-ui/react/radio';
import { mergeClassName } from '../utils/class-names.js';
import styles from './radio.module.css.js';

function RadioRoot({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Radio.Root, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.radio, className)
    });
}
function RadioIndicator({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Radio.Indicator, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.indicator, className)
    });
}

export { RadioIndicator, RadioRoot };
