import { jsx } from 'react/jsx-runtime';
import { Tooltip } from '@base-ui/react/tooltip';
import { mergeClassName } from '../utils/class-names.js';
import tooltipStyles from './tooltip.module.css.js';

/** The default `sideOffset` keeps the tooltip clear of its trigger's focus ring. */ function TooltipPositioner({ ref, // The focus ring's width (borderWidth.focusRing, 2px) plus its outline offset (borderWidth.medium, 2px).
sideOffset = 4, ...props }) {
    return /*#__PURE__*/ jsx(Tooltip.Positioner, {
        ...props,
        ref: ref,
        sideOffset: sideOffset
    });
}
function TooltipPopup({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Tooltip.Popup, {
        ...props,
        ref: ref,
        className: mergeClassName(tooltipStyles.popup, className)
    });
}

export { TooltipPopup, TooltipPositioner };
