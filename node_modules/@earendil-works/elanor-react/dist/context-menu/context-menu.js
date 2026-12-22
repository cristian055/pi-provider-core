import { jsx } from 'react/jsx-runtime';
import { ContextMenu } from '@base-ui/react/context-menu';
import { mergeClassName } from '../utils/class-names.js';
import styles from './context-menu.module.css.js';

// React bubbles events from portaled descendants, such as the popup of a menu inside the trigger,
// through the trigger. Only presses on the trigger's own elements open the context menu.
function ignorePortaledTarget(event) {
    if (!(event.target instanceof Node && event.currentTarget.contains(event.target))) {
        event.preventBaseUIHandler();
    }
}
/**
 * The area that opens the menu on right click or long press. On touch screens, a long press
 * opens the menu instead of selecting the area's text.
 */ function ContextMenuTrigger({ ref, className, onContextMenu, onTouchStart, ...props }) {
    return /*#__PURE__*/ jsx(ContextMenu.Trigger, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.trigger, className),
        onContextMenu: (event)=>{
            onContextMenu?.(event);
            ignorePortaledTarget(event);
        },
        onTouchStart: (event)=>{
            onTouchStart?.(event);
            ignorePortaledTarget(event);
        }
    });
}

export { ContextMenuTrigger };
