import { Menu } from '@base-ui/react/menu';
export { MenuGroup as Group, MenuGroupLabel as GroupLabel, MenuItem as Item, MenuLinkItem as LinkItem, MenuPopup as Popup, MenuPositioner as Positioner, MenuSeparator as Separator } from './menu.js';

const Root = Menu.Root;
const Viewport = Menu.Viewport;
const Handle = Menu.Handle;
const Trigger = Menu.Trigger;
const Portal = Menu.Portal;
const createHandle = Menu.createHandle;

export { Handle, Portal, Root, Trigger, Viewport, createHandle };
