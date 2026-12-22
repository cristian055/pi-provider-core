import { jsx } from 'react/jsx-runtime';
import { useSyncExternalStore } from 'react';
import { Root, Portal } from '../tooltip/index.js';
import styles from './file-tree.module.css.js';
import { TooltipPositioner, TooltipPopup } from '../tooltip/tooltip.js';

const DELAY_MS = 600;
/**
 * One tooltip for the whole tree. State lives outside React, like the tab stop, so showing it
 * renders only the tooltip, never the rows.
 */ function createOverflowTooltipStore() {
    let tip = null;
    let timeout = 0;
    const listeners = new Set();
    const emit = (next)=>{
        tip = next;
        for (const listener of listeners)listener();
    };
    const close = ()=>{
        if (tip?.open) emit({
            ...tip,
            open: false
        });
    };
    return {
        show (row, source) {
            window.clearTimeout(timeout);
            const label = row?.querySelector(`.${styles.label}`);
            if (!label || label.scrollWidth <= label.clientWidth) return close();
            const open = ()=>emit({
                    anchor: label,
                    text: label.textContent,
                    source,
                    open: true
                });
            // Focus shows at once; hover waits, unless a tooltip is already open (then it follows).
            if (source === 'focus' || tip?.open) open();
            else timeout = window.setTimeout(open, DELAY_MS);
        },
        hide (source) {
            window.clearTimeout(timeout);
            if (!tip?.open || source !== 'all' && tip.source !== source) return false;
            close();
            return true;
        },
        dispose: ()=>window.clearTimeout(timeout),
        get: ()=>tip,
        subscribe (listener) {
            listeners.add(listener);
            return ()=>listeners.delete(listener);
        }
    };
}
const getServerTip = ()=>null;
// Lay the popup over the label, so the full name continues the cut-off one in place.
const coverAnchor = ({ anchor })=>-anchor.height;
const keepOverAnchor = {
    side: 'none',
    align: 'shift'
};
function OverflowTooltip({ store }) {
    const tip = useSyncExternalStore(store.subscribe, store.get, getServerTip);
    // Nothing renders until a cut-off name is first hovered or focused.
    if (tip === null) return null;
    return /*#__PURE__*/ jsx(Root, {
        open: tip.open,
        onOpenChange: (open)=>{
            if (!open) store.hide('all');
        },
        disableHoverablePopup: true,
        children: /*#__PURE__*/ jsx(Portal, {
            children: /*#__PURE__*/ jsx(TooltipPositioner, {
                dir: "auto",
                anchor: tip.anchor,
                side: "bottom",
                align: "start",
                sideOffset: coverAnchor,
                collisionAvoidance: keepOverAnchor,
                children: /*#__PURE__*/ jsx(TooltipPopup, {
                    className: styles.tooltip,
                    "aria-hidden": true,
                    children: tip.text
                })
            })
        })
    });
}

export { OverflowTooltip, createOverflowTooltipStore };
