import { jsxs, jsx } from 'react/jsx-runtime';
import { Button } from '@base-ui/react/button';
import { mergeClassName } from '../utils/class-names.js';
import styles from './social-login.module.css.js';

function SocialLogin({ ref, icon, children, className, type = 'button', ...props }) {
    return /*#__PURE__*/ jsxs(Button, {
        ...props,
        ref: ref,
        type: type,
        className: mergeClassName(styles.root, className),
        children: [
            icon ? /*#__PURE__*/ jsx("span", {
                className: styles.icon,
                children: icon
            }) : null,
            /*#__PURE__*/ jsx("span", {
                className: styles.label,
                children: children
            })
        ]
    });
}

export { SocialLogin };
