import { Drawer } from '@base-ui/react/drawer';
export { DrawerBackdrop as Backdrop, DrawerDescription as Description, DrawerPopup as Popup, DrawerTitle as Title, DrawerViewport as Viewport } from './drawer.js';

const Root = Drawer.Root;
const Trigger = Drawer.Trigger;
const Portal = Drawer.Portal;
const Content = Drawer.Content;
const Close = Drawer.Close;
const VirtualKeyboardProvider = Drawer.VirtualKeyboardProvider;
const createHandle = Drawer.createHandle;

export { Close, Content, Portal, Root, Trigger, VirtualKeyboardProvider, createHandle };
