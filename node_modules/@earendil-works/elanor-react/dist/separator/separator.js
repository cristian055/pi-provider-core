import { jsx } from 'react/jsx-runtime';
import { Separator as Separator$1 } from '@base-ui/react/separator';
import { mergeClassName } from '../utils/class-names.js';
import styles from './separator.module.css.js';

function Separator({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Separator$1, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.root, className)
    });
}

export { Separator };
