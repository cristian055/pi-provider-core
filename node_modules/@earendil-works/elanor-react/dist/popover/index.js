import { Popover } from '@base-ui/react/popover';
export { PopoverDescription as Description, PopoverPopup as Popup, PopoverTitle as Title } from './popover.js';
export { PopoverStaticClose as StaticClose, PopoverStaticDescription as StaticDescription, PopoverStaticPopup as StaticPopup, PopoverStaticPositioner as StaticPositioner, PopoverStaticRoot as StaticRoot, PopoverStaticTitle as StaticTitle, PopoverStaticTrigger as StaticTrigger } from './popover-static.js';

const Root = Popover.Root;
const Trigger = Popover.Trigger;
const Portal = Popover.Portal;
const Positioner = Popover.Positioner;
const Close = Popover.Close;
const createHandle = Popover.createHandle;

export { Close, Portal, Positioner, Root, Trigger, createHandle };
