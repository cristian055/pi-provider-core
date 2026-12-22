import { Tooltip } from '@base-ui/react/tooltip';
export { TooltipPopup as Popup, TooltipPositioner as Positioner } from './tooltip.js';

const Provider = Tooltip.Provider;
const Root = Tooltip.Root;
const Trigger = Tooltip.Trigger;
const Portal = Tooltip.Portal;
const createHandle = Tooltip.createHandle;

export { Portal, Provider, Root, Trigger, createHandle };
