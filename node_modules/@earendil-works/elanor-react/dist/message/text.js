import { jsxs, Fragment, jsx } from 'react/jsx-runtime';
import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { useId, useRef, useState, useLayoutEffect } from 'react';
import { useDisclosure, revealFocusPastCut } from '../utils/disclosure.js';
import { observeSize } from '../utils/observe-size.js';
import styles from './message.module.css.js';

/** Matches the `12lh` clamp in message.module.css. */ const LINES = 12;
/**
 * Whether the heights alone cut the text: where more than half a line of it is hidden. The room
 * adds at most a line, so in that band they can't tell (`undefined`), and the last line decides.
 */ function cutByHeights({ body, clip }) {
    // No reference yet, such as without `lh` or in a skipped subtree: decided again once it has a size.
    if (clip === 0) return false;
    const line = clip / LINES;
    const hidden = body - clip;
    if (hidden > line * 1.5) return true;
    if (hidden > line / 2) return undefined;
    return false;
}
/**
 * How far the box of the text's last line reaches past `clip`, from a Range on the last text
 * node: read-only, and unlike the body's height, without Info's room.
 */ function lastLineOverflow(body, clip, limit, line) {
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    let last = walker.lastChild();
    while(last && !last.textContent?.trim())last = walker.previousNode();
    if (!last) return 0;
    const range = document.createRange();
    range.selectNodeContents(last);
    const rects = range.getClientRects();
    const rect = rects[rects.length - 1];
    if (!rect) return 0;
    // The reference starts where the body does; rects are scaled with the bubble under a finger,
    // its measured height isn't.
    const box = clip.getBoundingClientRect();
    const scale = box.height / limit || 1;
    return ((rect.top + rect.bottom) / 2 - box.top) / scale + line / 2 - limit;
}
/**
 * Any content: text, Chips, Mentions, `Message.Quote`. Past 12 lines it shows 12, the last fading
 * out, with Show more below. Only the height is limited, so find in page, copying and assistive
 * technology get the whole text. When the focus moves to a link or a control past the cut, the
 * whole text shows, as with Show more. Renders a `div` with `data-truncated` and `data-expanded`,
 * followed by the button.
 */ function MessageText({ ref = null, render, showMoreLabel = 'Show more', showLessLabel = 'Show less', id, children, ...props }) {
    const generatedId = useId();
    const textId = id ?? generatedId;
    const textRef = useRef(null);
    const bodyRef = useRef(null);
    const clipRef = useRef(null);
    const measuredRef = useRef(undefined);
    const buttonRef = useRef(null);
    const [truncated, setTruncated] = useState(false);
    // Kept when the text fits, so it applies again when the cut comes back.
    const [opened, setOpened] = useState(false);
    const expanded = truncated && opened;
    useLayoutEffect(()=>{
        const body = bodyRef.current;
        const clip = clipRef.current;
        if (!body || !clip) return undefined;
        const measured = {
            // Read only, now, so the first paint is cut: with no writes between, every Text shares one
            // layout.
            heights: {
                body: body.getBoundingClientRect().height,
                clip: clip.getBoundingClientRect().height
            },
            decide: ()=>{
                const { clip: limit } = measured.heights;
                const line = limit / LINES;
                const long = cutByHeights(measured.heights) ?? lastLineOverflow(body, clip, limit, line) > line / 2;
                setTruncated(long);
            }
        };
        measuredRef.current = measured;
        measured.decide();
        // The observer's updates land a frame later: `flushSync` there would resize ancestors other
        // observers watch and fire "ResizeObserver loop completed" errors.
        return observeSize([
            body,
            clip
        ], (sizes)=>{
            let changed = false;
            for (const [element, size] of sizes){
                const part = element === body ? 'body' : 'clip';
                // Outside the band, a new width at the same heights changes nothing.
                if (measured.heights[part] === size && cutByHeights(measured.heights) !== undefined) {
                    continue;
                }
                measured.heights[part] = size;
                changed = true;
            }
            if (changed) measured.decide();
        });
    }, []);
    const childrenSeen = useRef(false);
    useLayoutEffect(()=>{
        // The mount effect has just decided for these children.
        if (!childrenSeen.current) {
            childrenSeen.current = true;
            return;
        }
        const measured = measuredRef.current;
        // New content at the same heights, which the observer doesn't report: only in the band near
        // the limit can it change the cut.
        if (measured && cutByHeights(measured.heights) === undefined) measured.decide();
    }, [
        children
    ]);
    const startDisclosure = useDisclosure(textRef, buttonRef, expanded);
    const onToggle = ()=>{
        const { body, clip } = measuredRef.current?.heights ?? {
            body: 0,
            clip: 0
        };
        startDisclosure(expanded ? body : clip, expanded ? clip : body);
        setOpened(!expanded);
    };
    const onFocus = (event)=>{
        if (truncated && !expanded) revealFocusPastCut(event, ()=>setOpened(true));
    };
    const element = useRender({
        defaultTagName: 'div',
        render,
        ref: [
            ref,
            textRef
        ],
        state: {
            truncated,
            expanded
        },
        props: mergeProps({
            className: styles.text,
            id: textId,
            onFocus,
            children: /*#__PURE__*/ jsxs(Fragment, {
                children: [
                    /*#__PURE__*/ jsx("span", {
                        ref: clipRef,
                        className: styles.clip,
                        "aria-hidden": true
                    }),
                    /*#__PURE__*/ jsx("div", {
                        ref: bodyRef,
                        className: styles.body,
                        children: children
                    })
                ]
            })
        }, props)
    });
    return /*#__PURE__*/ jsxs(Fragment, {
        children: [
            element,
            truncated ? // A line in the text's type: the button shares Info's baseline, and the line keeps its room.
            /*#__PURE__*/ jsx("div", {
                className: styles.toggle,
                children: /*#__PURE__*/ jsx("button", {
                    ref: buttonRef,
                    type: "button",
                    className: styles.more,
                    "aria-expanded": expanded,
                    "aria-controls": textId,
                    onClick: onToggle,
                    children: expanded ? showLessLabel : showMoreLabel
                })
            }) : null
        ]
    });
}

export { MessageText };
