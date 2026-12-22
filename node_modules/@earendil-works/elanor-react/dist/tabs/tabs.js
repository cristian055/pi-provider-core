import { jsx } from 'react/jsx-runtime';
import { Tabs } from '@base-ui/react/tabs';
import { mergeClassName } from '../utils/class-names.js';
import styles from './tabs.module.css.js';

function TabsRoot({ ref, ...props }) {
    return /*#__PURE__*/ jsx(Tabs.Root, {
        ...props,
        ref: ref,
        orientation: "horizontal"
    });
}
function TabsList({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Tabs.List, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.list, className)
    });
}
function TabsTab({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Tabs.Tab, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.tab, className)
    });
}
function TabsIndicator({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Tabs.Indicator, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.indicator, className)
    });
}
function TabsPanel({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(Tabs.Panel, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.panel, className)
    });
}

export { TabsIndicator, TabsList, TabsPanel, TabsRoot, TabsTab };
