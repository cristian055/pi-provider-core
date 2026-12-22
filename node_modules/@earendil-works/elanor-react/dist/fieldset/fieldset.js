import { jsx } from 'react/jsx-runtime';
import { Fieldset } from '@base-ui/react/fieldset';
import { use } from 'react';
import { mergeClassName } from '../utils/class-names.js';
import { DisabledContext } from '../utils/disabled-context.js';
import styles from './fieldset.module.css.js';

function FieldsetRoot({ ref, className, ...props }) {
    const disabled = use(DisabledContext) || Boolean(props.disabled);
    return /*#__PURE__*/ jsx(DisabledContext, {
        value: disabled,
        children: /*#__PURE__*/ jsx(Fieldset.Root, {
            ...props,
            ref: ref,
            className: mergeClassName(styles.root, className)
        })
    });
}
function FieldsetLegend({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Fieldset.Legend, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.legend, className)
    });
}

export { FieldsetLegend, FieldsetRoot };
