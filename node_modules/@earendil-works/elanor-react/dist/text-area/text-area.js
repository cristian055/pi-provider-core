import { jsx } from 'react/jsx-runtime';
import { Field } from '@base-ui/react/field';
import { mergeClassName, classes } from '../utils/class-names.js';
import styles from './text-area.module.css.js';

function TextArea({ ref, className, style, value, defaultValue, onValueChange, monospace = false, id, name, disabled, autoFocus, 'aria-describedby': ariaDescribedBy, 'aria-invalid': ariaInvalid, ...props }) {
    return /*#__PURE__*/ jsx(Field.Control, {
        id: id,
        name: name,
        disabled: disabled,
        autoFocus: autoFocus,
        value: value,
        defaultValue: defaultValue,
        onValueChange: onValueChange,
        style: style,
        "aria-describedby": ariaDescribedBy,
        "aria-invalid": ariaInvalid,
        // Compose the native element through Base UI's render API: textarea events
        // and its ref stay typed against the actual element, while Field owns value state.
        render: /*#__PURE__*/ jsx("textarea", {
            ...props,
            ref: ref
        }),
        className: mergeClassName(classes(styles.textarea, monospace && styles.monospace), className)
    });
}

export { TextArea };
