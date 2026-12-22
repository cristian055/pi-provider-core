import { jsx } from 'react/jsx-runtime';
import { mergeProps } from '@base-ui/react/merge-props';
import { classes } from '../utils/class-names.js';
import { useTouchPress } from '../utils/use-touch-press.js';
import { ButtonContent } from './button-content.js';
import styles from './button.module.css.js';

/**
 * A link that looks like a Button, for navigation such as a call to action. Renders a plain `a`
 * without a button role, and passes its props and ref through, so a router can wrap it. Renders
 * `data-touch-press` while a finger is on it.
 */ function ButtonLink({ ref, hierarchy = 'primary', semantic = 'neutral', density = 'default', iconStart, iconEnd, className, children, ...props }) {
    const touchPress = useTouchPress({
        fill: 'root'
    });
    return /*#__PURE__*/ jsx("a", {
        ...mergeProps({
            onPointerDown: touchPress.onPointerDown
        }, props),
        ref: ref,
        "data-density": density,
        "data-icon-start": iconStart ? '' : undefined,
        "data-icon-end": iconEnd ? '' : undefined,
        "data-hierarchy": hierarchy,
        "data-semantic": semantic,
        "data-touch-press": touchPress.touchPressed ? '' : undefined,
        className: classes(styles.root, className),
        children: /*#__PURE__*/ jsx(ButtonContent, {
            iconStart: iconStart,
            iconEnd: iconEnd,
            children: children
        })
    });
}

export { ButtonLink };
