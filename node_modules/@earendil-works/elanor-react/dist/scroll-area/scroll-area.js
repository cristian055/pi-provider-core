import { jsx } from 'react/jsx-runtime';
import { mergeProps } from '@base-ui/react/merge-props';
import { ScrollArea } from '@base-ui/react/scroll-area';
import { useState, useMemo, useCallback, createContext, use, Children, isValidElement, cloneElement } from 'react';
import { mergeClassName } from '../utils/class-names.js';
import { useMergedRef } from '../utils/refs.js';
import styles from './scroll-area.module.css.js';

/** Base UI's viewport ref is private. State, not a ref: the Scrollbar may mount first. */ const ViewportContext = /* @__PURE__ */ /*#__PURE__*/ createContext(null);
function useViewportContext() {
    const value = use(ViewportContext);
    if (value === null) throw new Error('ScrollArea parts must be inside ScrollArea.Root.');
    return value;
}
function ScrollAreaRoot({ ref, className, ...props }) {
    const [viewport, setViewport] = useState(null);
    const value = useMemo(()=>({
            viewport,
            setViewport
        }), [
        viewport
    ]);
    return /*#__PURE__*/ jsx(ViewportContext, {
        value: value,
        children: /*#__PURE__*/ jsx(ScrollArea.Root, {
            ...props,
            ref: ref,
            className: mergeClassName(styles.root, className)
        })
    });
}
// The type React gives a lazy node, as Base UI checks it.
const reactLazy = Symbol.for('react.lazy');
/**
 * A function or an element; none for a falsy `render`, as in Base UI. A Server Component's element
 * arrives wrapped as a lazy node, which `Children.toArray` unwraps, as in Base UI. Only lazy nodes:
 * it rekeys an element, which would remount it when the name comes and goes.
 */ function resolveRender(render) {
    if (!render) return undefined;
    // The render union is only told apart at runtime; Base UI does the same.
    if (typeof render === 'function') return {
        type: 'function',
        render
    };
    const lazy = '$$typeof' in render && render.$$typeof === reactLazy;
    const element = lazy ? Children.toArray(render)[0] : render;
    if (!/*#__PURE__*/ isValidElement(element)) {
        throw new Error('ScrollArea.Viewport: `render` must be a React element or a function.');
    }
    return {
        type: 'element',
        element
    };
}
/** Renders the Viewport, or your `render`, as a region with `name` while it overflows. */ function renderRegion(render, name) {
    const renderAsRegion = (props, state)=>{
        const overflowing = state.hasOverflowX || state.hasOverflowY;
        const viewportProps = overflowing ? {
            ...props,
            role: 'region',
            ...name
        } : props;
        if (render === undefined) return /*#__PURE__*/ jsx("div", {
            ...viewportProps
        });
        if (render.type === 'function') return render.render(viewportProps, state);
        // As Base UI renders an element: its own props merge over the Viewport's.
        const { element } = render;
        return /*#__PURE__*/ cloneElement(element, {
            ...mergeProps(viewportProps, element.props),
            ref: props.ref
        });
    };
    // Base UI warns about a component passed as `render` by the function's name.
    if (render?.type === 'function') {
        Object.defineProperty(renderAsRegion, 'name', {
            value: render.render.name
        });
    }
    return renderAsRegion;
}
/**
 * A Viewport named with `aria-label` or `aria-labelledby` is a `region` landmark with that name
 * while its content overflows, and has no role or name while it fits. Another `role` keeps its role
 * and name.
 */ function ScrollAreaViewport({ ref, fade, className, render, role, 'aria-label': label, 'aria-labelledby': labelledBy, ...props }) {
    const { setViewport } = useViewportContext();
    const region = Boolean(label || labelledBy) && (role === undefined || role === 'region');
    const regionRender = region ? resolveRender(render) : undefined;
    // Base UI merges a `render` element's ref only when it renders the element itself.
    const elementRef = regionRender?.type === 'element' ? regionRender.element.props.ref : undefined;
    const mergedRef = useMergedRef(ref, setViewport, elementRef);
    return /*#__PURE__*/ jsx(ScrollArea.Viewport, {
        ...props,
        ...region ? {
            render: renderRegion(regionRender, {
                'aria-label': label,
                'aria-labelledby': labelledBy
            })
        } : {
            render,
            role,
            'aria-label': label,
            'aria-labelledby': labelledBy
        },
        ref: mergedRef,
        "data-fade": fade ? '' : undefined,
        className: mergeClassName(styles.viewport, className)
    });
}
function ScrollAreaContent({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(ScrollArea.Content, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.content, className)
    });
}
/** Base UI's `data-scrolling` timeout. */ const HIDE_AFTER = 500;
/** The browser may animate a wheel or key scroll: scrolls this soon after (ms) are a person's. */ const WHEEL_INTENT = 250;
const KEY_INTENT = 500;
/** Momentum after a finger lifts (ms). A fixed deadline, so scrolls from code can't extend it. */ const MOMENTUM = 1500;
const SCROLL_KEYS = /^(?:Arrow(?:Up|Down|Left|Right)|Page(?:Up|Down)|Home|End| )$/;
/** Typing scrolls a field to its caret; that isn't a person scrolling. */ function isEditable(target) {
    return target instanceof HTMLElement && (target.isContentEditable || target.matches('input, textarea, select'));
}
/**
 * Base UI's `data-scrolling` also marks scrolls from code within 100ms of any keydown, pointer
 * move or wheel (each further scroll restarts that window), and every scroll in touch mode.
 */ function watchReaderScrolling(scrollbar, viewport, vertical) {
    const position = ()=>vertical ? viewport.scrollTop : viewport.scrollLeft;
    let last = position();
    let intentUntil = 0;
    let touching = false;
    let hideTimer;
    const intend = (ms)=>{
        intentUntil = Math.max(intentUntil, performance.now() + ms);
    };
    const onScroll = ()=>{
        const now = position();
        if (now === last) return;
        last = now;
        if (!touching && performance.now() >= intentUntil) return;
        scrollbar.toggleAttribute('data-reader-scrolling', true);
        clearTimeout(hideTimer);
        hideTimer = setTimeout(()=>scrollbar.removeAttribute('data-reader-scrolling'), HIDE_AFTER);
    };
    const onWheel = ()=>intend(WHEEL_INTENT);
    const onKeyDown = (event)=>{
        if (event.defaultPrevented || isEditable(event.target) || !SCROLL_KEYS.test(event.key)) return;
        intend(KEY_INTENT);
    };
    const onTouchStart = ()=>{
        touching = true;
    };
    const onTouchEnd = (event)=>{
        if (event.touches.length > 0) return;
        touching = false;
        intend(MOMENTUM);
    };
    const passive = {
        passive: true
    };
    viewport.addEventListener('scroll', onScroll, passive);
    viewport.addEventListener('wheel', onWheel, passive);
    viewport.addEventListener('keydown', onKeyDown);
    viewport.addEventListener('touchstart', onTouchStart, passive);
    viewport.addEventListener('touchend', onTouchEnd, passive);
    viewport.addEventListener('touchcancel', onTouchEnd, passive);
    return ()=>{
        viewport.removeEventListener('scroll', onScroll);
        viewport.removeEventListener('wheel', onWheel);
        viewport.removeEventListener('keydown', onKeyDown);
        viewport.removeEventListener('touchstart', onTouchStart);
        viewport.removeEventListener('touchend', onTouchEnd);
        viewport.removeEventListener('touchcancel', onTouchEnd);
        clearTimeout(hideTimer);
        scrollbar.removeAttribute('data-reader-scrolling');
    };
}
/** Renders `data-visibility`, and `data-reader-scrolling` while a person scrolls. */ function ScrollAreaScrollbar({ ref, visibility = 'always', className, ...props }) {
    const { viewport } = useViewportContext();
    const vertical = props.orientation !== 'horizontal';
    // A ref callback, not an effect: Base UI mounts the element only once content overflows.
    const watch = useCallback((scrollbar)=>{
        if (visibility !== 'scrolling' || scrollbar === null || viewport === null) return;
        return watchReaderScrolling(scrollbar, viewport, vertical);
    }, [
        visibility,
        viewport,
        vertical
    ]);
    const mergedRef = useMergedRef(ref, watch);
    return /*#__PURE__*/ jsx(ScrollArea.Scrollbar, {
        ...props,
        ref: mergedRef,
        "data-visibility": visibility,
        className: mergeClassName(styles.scrollbar, className)
    });
}
function ScrollAreaThumb({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(ScrollArea.Thumb, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.thumb, className)
    });
}

export { ScrollAreaContent, ScrollAreaRoot, ScrollAreaScrollbar, ScrollAreaThumb, ScrollAreaViewport };
