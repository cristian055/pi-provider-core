import { jsxs, Fragment, jsx } from 'react/jsx-runtime';
import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { classes } from '../utils/class-names.js';
import styles from './card.module.css.js';

/**
 * A padded block for related content. Renders a `div` by default; render an `<a>` to make the whole
 * card a link, which gets hover and focus styles.
 */ function Card({ ref, render, label, value, description, padded = true, children, ...props }) {
    return useRender({
        defaultTagName: 'div',
        render,
        ref,
        props: mergeProps({
            className: classes(styles.root, padded && styles.padded)
        }, props, {
            children: children ?? /*#__PURE__*/ jsxs(Fragment, {
                children: [
                    /*#__PURE__*/ jsxs("div", {
                        className: styles.content,
                        children: [
                            label === undefined ? null : /*#__PURE__*/ jsx("div", {
                                className: styles.label,
                                children: label
                            }),
                            value === undefined ? null : /*#__PURE__*/ jsx("div", {
                                className: styles.value,
                                children: value
                            })
                        ]
                    }),
                    description === undefined ? null : /*#__PURE__*/ jsx("div", {
                        className: styles.description,
                        children: description
                    })
                ]
            })
        })
    });
}

export { Card };
