import { jsx } from 'react/jsx-runtime';
import { Button as Button$1 } from '@base-ui/react/button';
import { mergeProps } from '@base-ui/react/merge-props';
import { mergeClassName } from '../utils/class-names.js';
import { useTouchPress } from '../utils/use-touch-press.js';
import { ButtonContent } from './button-content.js';
import styles from './button.module.css.js';

/**
 * Triggers an action, such as saving a form or opening a dialog. Renders `data-touch-press` while a
 * finger is on it.
 */ function Button({ ref, hierarchy = 'primary', semantic = 'neutral', density = 'default', iconStart, iconEnd, pending = false, disabled = false, focusableWhenDisabled = false, type = 'button', className, children, ...props }) {
    const touchPress = useTouchPress({
        fill: 'root'
    });
    return /*#__PURE__*/ jsx(Button$1, {
        ...mergeProps({
            onPointerDown: touchPress.onPointerDown
        }, props),
        ref: ref,
        type: type,
        disabled: disabled || pending,
        focusableWhenDisabled: focusableWhenDisabled || pending,
        "aria-busy": pending || props['aria-busy'],
        "data-density": density,
        "data-icon-start": iconStart ? '' : undefined,
        "data-icon-end": iconEnd ? '' : undefined,
        "data-hierarchy": hierarchy,
        "data-semantic": semantic,
        "data-touch-press": touchPress.touchPressed ? '' : undefined,
        className: mergeClassName(styles.root, className),
        children: /*#__PURE__*/ jsx(ButtonContent, {
            iconStart: iconStart,
            iconEnd: iconEnd,
            children: children
        })
    });
}

export { Button };
