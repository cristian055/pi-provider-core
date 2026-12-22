import { jsxs, Fragment, jsx } from 'react/jsx-runtime';
import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { useId, useRef, useLayoutEffect } from 'react';
import { Skeleton } from '../skeleton/skeleton.js';
import { useDisclosure, revealFocusPastCut } from '../utils/disclosure.js';
import { observeSize } from '../utils/observe-size.js';
import { useFileCardContext } from './context.js';
import styles from './file-card.module.css.js';

/**
 * The file itself below the header, such as an image, a drawing or an HTML page in an `iframe`,
 * as wide as the card. Up to `semantic.dimension.size.maxHeight.fileCard.media` tall, and never
 * taller than 70% of the window: taller content fades out at the bottom, with Show more below.
 * Only the height is limited, so find in page and assistive technology get the whole content.
 * When the focus moves to an element past the cut, Media shows the whole content, as Show more
 * does. An `img` fills the width. Renders a rule, a `div` and the button.
 */ function FileCardMedia({ ref = null, render, showMoreLabel = 'Show more', showLessLabel = 'Show less', errorLabel = 'This file could not be loaded.', id, children, ...props }) {
    const { state, actions } = useFileCardContext('FileCard.Media');
    const { setOverflowing } = actions;
    const generatedId = useId();
    const mediaId = id ?? generatedId;
    const mediaRef = useRef(null);
    const limitRef = useRef(null);
    const contentRef = useRef(null);
    const buttonRef = useRef(null);
    const heights = useRef({
        content: 0,
        limit: 0
    });
    useLayoutEffect(()=>{
        const content = contentRef.current;
        const limit = limitRef.current;
        if (!content || !limit) return undefined;
        const measured = heights.current;
        // A pixel or more: rounding alone doesn't cut the content.
        const decide = ()=>setOverflowing(measured.content - measured.limit >= 1);
        // Read now, so the first paint already has Show more.
        measured.content = content.getBoundingClientRect().height;
        measured.limit = limit.getBoundingClientRect().height;
        decide();
        const stop = observeSize([
            content,
            limit
        ], (sizes)=>{
            measured.content = sizes.get(content) ?? measured.content;
            measured.limit = sizes.get(limit) ?? measured.limit;
            decide();
        });
        return ()=>{
            stop();
            setOverflowing(false);
        };
    }, [
        setOverflowing
    ]);
    const startDisclosure = useDisclosure(mediaRef, buttonRef, state.expanded);
    const onToggle = ()=>{
        const { content, limit } = heights.current;
        const next = !state.expanded;
        startDisclosure(next ? limit : content, next ? content : limit);
        actions.setExpanded(next);
    };
    const onFocus = (event)=>{
        if (state.overflowing && !state.expanded) {
            revealFocusPastCut(event, ()=>actions.setExpanded(true));
        }
    };
    const element = useRender({
        defaultTagName: 'div',
        render,
        ref: [
            ref,
            mediaRef
        ],
        props: mergeProps({
            className: styles.media,
            id: mediaId,
            onFocus,
            children: /*#__PURE__*/ jsxs(Fragment, {
                children: [
                    /*#__PURE__*/ jsx("span", {
                        ref: limitRef,
                        className: styles.limit,
                        "aria-hidden": true
                    }),
                    /*#__PURE__*/ jsx("div", {
                        ref: contentRef,
                        className: styles.content,
                        inert: state.status === 'loading',
                        hidden: state.status === 'error',
                        children: children
                    }),
                    state.status === 'loading' ? /*#__PURE__*/ jsx(Skeleton, {
                        className: styles.placeholder
                    }) : null,
                    state.status === 'error' ? /*#__PURE__*/ jsx("p", {
                        className: styles.error,
                        children: errorLabel
                    }) : null
                ]
            })
        }, props)
    });
    return /*#__PURE__*/ jsxs(Fragment, {
        children: [
            /*#__PURE__*/ jsx("span", {
                className: styles.rule
            }),
            element,
            state.overflowing ? /*#__PURE__*/ jsx("button", {
                ref: buttonRef,
                type: "button",
                className: styles.more,
                "aria-expanded": state.expanded,
                "aria-controls": mediaId,
                onClick: onToggle,
                children: state.expanded ? showLessLabel : showMoreLabel
            }) : null
        ]
    });
}

export { FileCardMedia };
