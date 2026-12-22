import { jsx } from 'react/jsx-runtime';
import { Collapsible } from '@base-ui/react/collapsible';
import { useRender } from '@base-ui/react/use-render';
import { mergeClassName } from '../utils/class-names.js';
import styles from './progressive-disclosure.module.css.js';

function ProgressiveDisclosureRoot({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Collapsible.Root, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.root, className)
    });
}
function PanelElement({ elementProps, render, state }) {
    const style = elementProps.style;
    const height = style?.['--collapsible-panel-height'];
    return useRender({
        render: typeof render === 'function' ? (props)=>render(props, state) : render,
        props: {
            ...elementProps,
            'data-height-transition': height !== undefined && height !== 'auto' ? '' : undefined
        }
    });
}
function ProgressiveDisclosurePanel({ ref, className, render, ...props }) {
    return /*#__PURE__*/ jsx(Collapsible.Panel, {
        ...props,
        render: (elementProps, state)=>/*#__PURE__*/ jsx(PanelElement, {
                elementProps: elementProps,
                render: render,
                state: state
            }),
        ref: ref,
        className: mergeClassName(styles.panel, className)
    });
}

export { ProgressiveDisclosurePanel, ProgressiveDisclosureRoot };
