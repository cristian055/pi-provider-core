import { jsx } from 'react/jsx-runtime';
import { Button } from '@base-ui/react/button';
import { mergeClassName, classes } from '../utils/class-names.js';
import barStyles from './top-navigation.module.css.js';

function TopNavigationRoot({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("header", {
        ...props,
        ref: ref,
        className: classes(barStyles.root, className)
    });
}
function TopNavigationIdentity({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("div", {
        ...props,
        ref: ref,
        className: classes(barStyles.identity, className)
    });
}
function TopNavigationNavigation({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("div", {
        ...props,
        ref: ref,
        className: classes(barStyles.navigation, className)
    });
}
/** A link in the bar's navigation. */ function TopNavigationLink({ ref, active = false, className, children, ...props }) {
    return /*#__PURE__*/ jsx("a", {
        ...props,
        ref: ref,
        "aria-current": active ? 'page' : props['aria-current'],
        className: classes(barStyles.link, className),
        children: children
    });
}
function TopNavigationActions({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("div", {
        ...props,
        ref: ref,
        className: classes(barStyles.actions, className)
    });
}
/** An icon button in the bar, styled like the menu's trigger. Name it with `aria-label`. */ function TopNavigationActionButton({ ref, type = 'button', className, ...props }) {
    return /*#__PURE__*/ jsx(Button, {
        ...props,
        ref: ref,
        type: type,
        className: mergeClassName(barStyles.actionButton, className)
    });
}

export { TopNavigationActionButton, TopNavigationActions, TopNavigationIdentity, TopNavigationLink, TopNavigationNavigation, TopNavigationRoot };
