import { ContextMenu } from '@base-ui/react/context-menu';
export { ContextMenuTrigger as Trigger } from './context-menu.js';
import '../menu/index.js';
export { MenuGroup as Group, MenuGroupLabel as GroupLabel, MenuItem as Item, MenuLinkItem as LinkItem, MenuPopup as Popup, MenuSeparator as Separator } from '../menu/menu.js';

const Root = ContextMenu.Root;
const Portal = ContextMenu.Portal;
const Positioner = ContextMenu.Positioner;

export { Portal, Positioner, Root };
