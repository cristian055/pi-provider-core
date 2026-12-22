import { jsx, jsxs, Fragment } from 'react/jsx-runtime';
import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { useId, useState, useRef, useLayoutEffect } from 'react';
import { Root, Portal } from '../tooltip/index.js';
import { FileCardContext, useFileCardContext } from './context.js';
import styles from './file-card.module.css.js';
import { TooltipPositioner, TooltipPopup } from '../tooltip/tooltip.js';

/** Base UI's hover delay for a tooltip, as on FileTree's cut-off names. */ const TOOLTIP_DELAY_MS = 600;
let tooltipTimer = 0;
/** One pointer rests on one title at a time, so every title shares the timer. */ function scheduleTooltip(open) {
    window.clearTimeout(tooltipTimer);
    tooltipTimer = window.setTimeout(open, TOOLTIP_DELAY_MS);
}
function cancelTooltip() {
    window.clearTimeout(tooltipTimer);
}
/**
 * A file that the agent made or sent, such as a PDF report or an HTML page: a header with a
 * `FileCard.Icon`, `FileCard.Title`, `FileCard.Description` and `FileCard.Actions`, and an
 * optional `FileCard.Media` below it that shows the file itself. Up to
 * `semantic.dimension.size.maxWidth.content.small` wide, and as wide as its container with Media.
 * Named by its Title. Renders an `article` with `data-status`, `data-overflowing` and
 * `data-expanded`, and `aria-busy` while loading.
 */ function FileCardRoot({ ref, render, status = 'loaded', expanded: expandedProp, defaultExpanded = false, onExpandedChange, ...props }) {
    const titleId = useId();
    const [ownTitleId, setTitleId] = useState();
    const [ownExpanded, setOwnExpanded] = useState(defaultExpanded);
    const [overflows, setOverflowing] = useState(false);
    // Only loaded content overflows, and the media expands only while it overflows.
    const overflowing = overflows && status === 'loaded';
    const expanded = overflowing && (expandedProp ?? ownExpanded);
    const state = {
        status,
        overflowing,
        expanded
    };
    const context = {
        state,
        actions: {
            setExpanded: (next)=>{
                setOwnExpanded(next);
                onExpandedChange?.(next);
            },
            setOverflowing,
            setTitleId
        },
        meta: {
            titleId
        }
    };
    const element = useRender({
        defaultTagName: 'article',
        render,
        ref,
        state,
        props: mergeProps({
            className: styles.root,
            'aria-labelledby': ownTitleId ?? titleId,
            'aria-busy': status === 'loading' || undefined
        }, props)
    });
    return /*#__PURE__*/ jsx(FileCardContext, {
        value: context,
        children: element
    });
}
/**
 * The icon of the file type, such as a page for an HTML file, `semantic.dimension.size.icon` in
 * `semantic.color.icon.secondary`. Hidden from assistive technology. Renders a `span`.
 */ function FileCardIcon({ ref, render, ...props }) {
    return useRender({
        defaultTagName: 'span',
        render,
        ref,
        props: mergeProps({
            className: styles.icon,
            'aria-hidden': true
        }, props)
    });
}
/**
 * The name of the file, on one line. It truncates before the Description does, and a pointer
 * resting on a truncated name shows it whole in a tooltip. Names the card. Renders a `span`: to
 * open the file, render your `a` with its `href`, or your `button` with `type="button"`. Then a
 * press anywhere on the header outside the Actions opens it, and on touch screens a tap anywhere
 * on the card.
 */ function FileCardTitle({ ref = null, render, id, ...props }) {
    const { actions, meta } = useFileCardContext('FileCard.Title');
    const { setTitleId } = actions;
    const title = useRef(null);
    // Undefined until a pointer first rests on a truncated title; the Tooltip mounts then.
    const [tooltip, setTooltip] = useState();
    // Root's `aria-labelledby` follows a Title's own `id`.
    useLayoutEffect(()=>{
        if (id === undefined) return undefined;
        setTitleId(id);
        return ()=>setTitleId(undefined);
    }, [
        id,
        setTitleId
    ]);
    const close = ()=>setTooltip((shown)=>shown?.open ? {
                ...shown,
                open: false
            } : shown);
    const show = (event)=>{
        const element = event.currentTarget;
        // Measured now rather than observed, so a card costs nothing until a pointer arrives.
        if (event.pointerType === 'touch' || element.scrollWidth <= element.clientWidth) return;
        const text = element.textContent;
        scheduleTooltip(()=>setTooltip({
                open: true,
                text
            }));
    };
    const hide = ()=>{
        cancelTooltip();
        close();
    };
    const element = useRender({
        defaultTagName: 'span',
        render,
        ref: [
            ref,
            title
        ],
        props: mergeProps({
            className: styles.title,
            id: id ?? meta.titleId,
            onPointerEnter: show,
            onPointerLeave: hide,
            onPointerDown: hide
        }, props)
    });
    return /*#__PURE__*/ jsxs(Fragment, {
        children: [
            element,
            tooltip === undefined ? null : /*#__PURE__*/ jsx(Root, {
                open: tooltip.open,
                onOpenChange: (open)=>{
                    if (!open) close();
                },
                children: /*#__PURE__*/ jsx(Portal, {
                    children: /*#__PURE__*/ jsx(TooltipPositioner, {
                        anchor: title,
                        side: "top",
                        align: "start",
                        children: /*#__PURE__*/ jsx(TooltipPopup, {
                            "aria-hidden": true,
                            children: tooltip.text
                        })
                    })
                })
            })
        ]
    });
}
/**
 * The file type with its size or its version, such as "PDF · 1.2 MB", beside the Title in
 * `semantic.color.text.secondary`. It keeps its width while the Title truncates. Renders a
 * `span`.
 */ function FileCardDescription({ ref, render, ...props }) {
    return useRender({
        defaultTagName: 'span',
        render,
        ref,
        props: mergeProps({
            className: styles.description
        }, props)
    });
}
/**
 * Buttons at the end of the header, above the Title's press area, such as an `IconButton` with
 * `density="default"` that downloads the file. The last icon ends where the header's content
 * does. Renders a `div`.
 */ function FileCardActions({ ref, render, ...props }) {
    return useRender({
        defaultTagName: 'div',
        render,
        ref,
        props: mergeProps({
            className: styles.actions
        }, props)
    });
}

export { FileCardActions, FileCardDescription, FileCardIcon, FileCardRoot, FileCardTitle };
