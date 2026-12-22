import { jsx, jsxs } from 'react/jsx-runtime';
import { mergeProps } from '@base-ui/react/merge-props';
import { Popover } from '@base-ui/react/popover';
import { useRender } from '@base-ui/react/use-render';
import { useState } from 'react';
import tooltipStyles from '../tooltip/tooltip.module.css.js';
import styles from './message.module.css.js';

/** Base UI Tooltip's default delay. */ const HINT_DELAY_MS = 600;
/**
 * A 12px slot before the time, a `span`. With `label` and an icon it holds a button named by the
 * label, showing it as a hint on hover, focus and tap (a Popover, since a Tooltip ignores touch).
 * Without, it is empty and keeps the room, hidden from assistive technology.
 */ function MessageStatus(props) {
    return props.label === undefined ? /*#__PURE__*/ jsx(MessageStatusRoom, {
        ...props
    }) : /*#__PURE__*/ jsx(MessageStatusHint, {
        ...props
    });
}
function MessageStatusRoom({ ref, render, ...props }) {
    return useRender({
        defaultTagName: 'span',
        render,
        ref,
        props: mergeProps({
            className: styles.status,
            'aria-hidden': true
        }, props)
    });
}
function MessageStatusHint({ ref, render, label, children, ...props }) {
    const [open, setOpen] = useState(false);
    // The slot holds the trigger, so what Base UI renders beside an open trigger (its focus guards)
    // stays inside it: Info's children remain Status and Time.
    const popover = /*#__PURE__*/ jsxs(Popover.Root, {
        open: open,
        onOpenChange: setOpen,
        children: [
            /*#__PURE__*/ jsx(Popover.Trigger, {
                openOnHover: true,
                delay: HINT_DELAY_MS,
                className: styles.hint,
                "aria-label": label,
                // A Tooltip opens on keyboard focus, not on the focus a press gives.
                onFocus: (event)=>{
                    if (event.currentTarget.matches(':focus-visible')) setOpen(true);
                },
                onBlur: ()=>setOpen(false),
                children: children
            }),
            /*#__PURE__*/ jsx(Popover.Portal, {
                children: /*#__PURE__*/ jsx(Popover.Positioner, {
                    side: "top",
                    sideOffset: 4,
                    children: /*#__PURE__*/ jsx(Popover.Popup, {
                        className: tooltipStyles.popup,
                        initialFocus: false,
                        finalFocus: false,
                        children: label
                    })
                })
            })
        ]
    });
    return useRender({
        defaultTagName: 'span',
        render,
        ref,
        props: mergeProps({
            className: styles.status,
            children: popover
        }, props)
    });
}

export { MessageStatus };
