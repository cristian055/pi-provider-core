import { jsx } from 'react/jsx-runtime';
import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import styles from './mention.module.css.js';

/**
 * A person or an agent named in text, such as "@ann", in the information fill. Renders a `span`
 * with `data-mention`, as tall as its text and centred in the line. Stays on one line, at most
 * three quarters of its container, and its text is cut with an ellipsis.
 */ function Mention({ ref, render, children, ...props }) {
    return useRender({
        defaultTagName: 'span',
        render,
        ref,
        props: {
            ...mergeProps({
                className: styles.root,
                children: /*#__PURE__*/ jsx("span", {
                    className: styles.text,
                    children: children
                })
            }, props),
            'data-mention': ''
        }
    });
}

export { Mention };
