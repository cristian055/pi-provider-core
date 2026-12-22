import { jsx } from 'react/jsx-runtime';
import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import { mergeClassName } from '../utils/class-names.js';
import styles from './segmented-control.module.css.js';

function SegmentedControl({ ref, density = 'default', className, ...props }) {
    return /*#__PURE__*/ jsx(ToggleGroup, {
        ...props,
        orientation: "horizontal",
        multiple: false,
        ref: ref,
        "data-density": density,
        className: mergeClassName(styles.root, className)
    });
}
function SegmentedControlItem({ ref, className, type = 'button', ...props }) {
    return /*#__PURE__*/ jsx(Toggle, {
        ...props,
        ref: ref,
        type: type,
        className: mergeClassName(styles.item, className)
    });
}

export { SegmentedControl, SegmentedControlItem };
