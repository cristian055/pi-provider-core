import { jsxs, jsx } from 'react/jsx-runtime';
import { classes } from '../utils/class-names.js';
import scroll from '../utils/native-scroll.module.css.js';
import styles from './code-snippet.module.css.js';

/**
 * Long lines scroll left to right. The outer `div` carries `data-code-snippet` for spacing in Prose.
 */ function CodeSnippet({ ref, children, actions, fade, variant = 'block', className, ...props }) {
    return /*#__PURE__*/ jsxs("div", {
        ...props,
        ref: ref,
        "data-code-snippet": "",
        "data-variant": variant,
        className: classes(styles.root, className),
        children: [
            /*#__PURE__*/ jsx("div", {
                dir: "ltr",
                "data-fade": fade ? '' : undefined,
                className: classes(scroll.viewport, styles.scroller),
                children: /*#__PURE__*/ jsx("pre", {
                    className: styles.content,
                    children: /*#__PURE__*/ jsx("code", {
                        className: styles.code,
                        children: children
                    })
                })
            }),
            actions ? /*#__PURE__*/ jsx("span", {
                className: styles.actions,
                children: actions
            }) : null
        ]
    });
}

export { CodeSnippet };
