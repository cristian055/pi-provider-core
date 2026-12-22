import { jsx } from 'react/jsx-runtime';
import { Input as Input$1 } from '@base-ui/react/input';
import { mergeClassName } from '../utils/class-names.js';
import styles from './input.module.css.js';

const inputTypes = [
    'text',
    'email',
    'password',
    'tel',
    'url'
];
function Input({ ref, className, type = 'text', ...props }) {
    if (!inputTypes.includes(type)) {
        throw new TypeError(`Input does not support type="${type}". Use one of: ${inputTypes.join(', ')}.`);
    }
    return /*#__PURE__*/ jsx(Input$1, {
        ...props,
        ref: ref,
        type: type,
        className: mergeClassName(styles.control, className)
    });
}

export { Input };
