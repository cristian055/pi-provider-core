import { jsxs, jsx } from 'react/jsx-runtime';
import '../field/index.js';
import { FieldRoot, FieldLabel, FieldDescription, FieldError } from '../field/field.js';

function ControlAndLabel({ ref, label, children, description, error, className, ...props }) {
    return /*#__PURE__*/ jsxs(FieldRoot, {
        ...props,
        ref: ref,
        className: className,
        children: [
            /*#__PURE__*/ jsx(FieldLabel, {
                children: label
            }),
            children,
            description ? /*#__PURE__*/ jsx(FieldDescription, {
                children: description
            }) : null,
            /*#__PURE__*/ jsx(FieldError, {
                children: error
            })
        ]
    });
}

export { ControlAndLabel };
