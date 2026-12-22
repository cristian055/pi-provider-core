import { jsx } from 'react/jsx-runtime';
import { Switch } from '@base-ui/react/switch';
import { mergeClassName } from '../utils/class-names.js';
import styles from './switch.module.css.js';

function SwitchRoot({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Switch.Root, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.root, className)
    });
}
function SwitchThumb({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Switch.Thumb, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.thumb, className)
    });
}

export { SwitchRoot, SwitchThumb };
