import { jsx } from 'react/jsx-runtime';
import { Button } from '@base-ui/react/button';
import { mergeProps } from '@base-ui/react/merge-props';
import { mergeClassName } from '../utils/class-names.js';
import { useTouchPress } from '../utils/use-touch-press.js';
import styles from './icon-button.module.css.js';

/**
 * A button that shows only an icon. Needs an `aria-label`. Renders `data-density`,
 * `data-hierarchy`, `data-semantic`, `data-touch-press` while a finger is on it, and
 * `data-icon-button`, through which containers style it.
 */ function IconButton({ ref, density = 'compact', hierarchy = 'tertiary', semantic = 'neutral', disabled = false, type = 'button', className, ...props }) {
    // `::before`: in compact density the fill is smaller than the button.
    const touchPress = useTouchPress({
        fill: '::before'
    });
    return /*#__PURE__*/ jsx(Button, {
        ...mergeProps({
            onPointerDown: touchPress.onPointerDown
        }, props),
        ref: ref,
        type: type,
        disabled: disabled,
        "data-icon-button": "",
        "data-density": density,
        "data-hierarchy": hierarchy,
        "data-semantic": semantic,
        "data-touch-press": touchPress.touchPressed ? '' : undefined,
        className: mergeClassName(styles.root, className)
    });
}

export { IconButton };
