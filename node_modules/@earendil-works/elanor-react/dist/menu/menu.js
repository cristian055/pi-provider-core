import { jsx, jsxs, Fragment } from 'react/jsx-runtime';
import { Menu } from '@base-ui/react/menu';
import { Separator } from '../separator/separator.js';
import { mergeClassName } from '../utils/class-names.js';
import styles from './menu.module.css.js';

const MenuPositioner = Menu.Positioner;
function MenuPopup({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Menu.Popup, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.popup, className)
    });
}
function MenuItemContent({ children, icon, endAdornment }) {
    return /*#__PURE__*/ jsxs(Fragment, {
        children: [
            icon ? /*#__PURE__*/ jsx("span", {
                className: styles.icon,
                children: icon
            }) : null,
            /*#__PURE__*/ jsx("span", {
                className: styles.label,
                children: children
            }),
            endAdornment ? /*#__PURE__*/ jsx("span", {
                className: styles.icon,
                children: endAdornment
            }) : null
        ]
    });
}
function MenuItem({ ref, children, icon, endAdornment, className, ...props }) {
    return /*#__PURE__*/ jsx(Menu.Item, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.item, className),
        children: /*#__PURE__*/ jsx(MenuItemContent, {
            icon: icon,
            endAdornment: endAdornment,
            children: children
        })
    });
}
function MenuLinkItem({ ref, children, icon, endAdornment, className, ...props }) {
    return /*#__PURE__*/ jsx(Menu.LinkItem, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.item, className),
        children: /*#__PURE__*/ jsx(MenuItemContent, {
            icon: icon,
            endAdornment: endAdornment,
            children: children
        })
    });
}
function MenuGroup({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Menu.Group, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.group, className)
    });
}
function MenuGroupLabel({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Menu.GroupLabel, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.groupLabel, className)
    });
}
function MenuSeparator({ ref, ...props }) {
    return /*#__PURE__*/ jsx(Separator, {
        ...props,
        ref: ref,
        orientation: "horizontal"
    });
}

export { MenuGroup, MenuGroupLabel, MenuItem, MenuLinkItem, MenuPopup, MenuPositioner, MenuSeparator };
