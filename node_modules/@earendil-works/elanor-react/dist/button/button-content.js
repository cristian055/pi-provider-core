import { jsxs, Fragment, jsx } from 'react/jsx-runtime';
import styles from './button.module.css.js';

/** The label between the decorative icons of Button and ButtonLink. */ function ButtonContent({ iconStart, iconEnd, children }) {
    return /*#__PURE__*/ jsxs(Fragment, {
        children: [
            iconStart ? /*#__PURE__*/ jsx("span", {
                className: styles.icon,
                "aria-hidden": "true",
                children: iconStart
            }) : null,
            children,
            iconEnd ? /*#__PURE__*/ jsx("span", {
                className: styles.icon,
                "aria-hidden": "true",
                children: iconEnd
            }) : null
        ]
    });
}

export { ButtonContent };
