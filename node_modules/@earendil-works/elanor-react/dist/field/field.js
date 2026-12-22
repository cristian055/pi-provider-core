import { jsx } from 'react/jsx-runtime';
import { Field } from '@base-ui/react/field';
import { use } from 'react';
import { mergeClassName } from '../utils/class-names.js';
import { DisabledContext } from '../utils/disabled-context.js';
import styles from './field.module.css.js';

function FieldRoot({ ref, className, ...props }) {
    const disabled = use(DisabledContext) || Boolean(props.disabled);
    return /*#__PURE__*/ jsx(DisabledContext, {
        value: disabled,
        children: /*#__PURE__*/ jsx(Field.Root, {
            ...props,
            ref: ref,
            className: mergeClassName(styles.root, className)
        })
    });
}
function FieldLabel({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Field.Label, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.label, className)
    });
}
function FieldDescription({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Field.Description, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.description, className)
    });
}
function FieldError({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Field.Error, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.error, className)
    });
}

export { FieldDescription, FieldError, FieldLabel, FieldRoot };
