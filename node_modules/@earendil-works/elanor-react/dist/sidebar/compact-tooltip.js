import { jsxs, jsx } from 'react/jsx-runtime';
import { Root, Trigger, Portal } from '../tooltip/index.js';
import { TooltipPositioner, TooltipPopup } from '../tooltip/tooltip.js';

// Private: keep the trigger mounted when enabling/disabling the visual hint.
function CompactTooltip({ children, label, disabled = false }) {
    return /*#__PURE__*/ jsxs(Root, {
        disabled: disabled,
        children: [
            /*#__PURE__*/ jsx(Trigger, {
                render: children
            }),
            /*#__PURE__*/ jsx(Portal, {
                children: /*#__PURE__*/ jsx(TooltipPositioner, {
                    side: "inline-end",
                    children: /*#__PURE__*/ jsx(TooltipPopup, {
                        children: label
                    })
                })
            })
        ]
    });
}

export { CompactTooltip };
