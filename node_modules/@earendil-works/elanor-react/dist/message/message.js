import { jsx, jsxs, Fragment } from 'react/jsx-runtime';
import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { useId, useMemo } from 'react';
import { SkeletonText } from '../skeleton/skeleton.js';
import { classes } from '../utils/class-names.js';
import { useTouchPress } from '../utils/use-touch-press.js';
import { MessageContext, useMessageContext } from './context.js';
import styles from './message.module.css.js';

function cssString(text) {
    return `"${text.replaceAll(/[\\"]/g, '\\$&').replaceAll(/\r\n|[\n\r\f]/g, '\\a ')}"`;
}
/**
 * One message, filling its row: a `Message.Bubble` with `Message.Actions` beside it and a
 * `Message.Footer` below, and nothing else; or content without a bubble, such as an answer, with
 * a Footer. Renders an `article` announced as "{name}, message": the name is your `aria-label`,
 * else the `Message.Sender`'s text. `aria-roledescription` defaults to "message"; pass one in the
 * reader's language. Renders `data-align`, `data-pending`, and `data-time` while it has a `time`.
 */ function MessageRoot({ ref, render, align = 'start', pending = false, time, ...props }) {
    const senderId = useId();
    const context = useMemo(()=>({
            senderId,
            time
        }), [
        senderId,
        time
    ]);
    const named = props['aria-label'] !== undefined || props['aria-labelledby'] !== undefined;
    const style = time === undefined ? undefined : {
        '--message-time': cssString(time)
    };
    const element = useRender({
        defaultTagName: 'article',
        render,
        ref,
        state: {
            align,
            pending
        },
        props: {
            ...mergeProps({
                className: styles.root,
                'aria-roledescription': 'message',
                'aria-labelledby': named ? undefined : senderId,
                style
            }, props),
            'data-time': time === undefined ? undefined : ''
        }
    });
    return /*#__PURE__*/ jsx(MessageContext, {
        value: context,
        children: element
    });
}
/**
 * The message's frame: as wide as its content, at most 85% of the row and
 * `semantic.dimension.size.maxWidth.content.small`. Prose inside takes the UI typeface, and a
 * `Skeleton` inside shows on its fill. Renders a `div`; render it as a `ContextMenu.Trigger` for
 * the message's menu. On touch screens it gives under a finger (`data-touch-press`) and grows
 * while its menu is open (`data-popup-open`). A press on a button or link inside it, such as a
 * chip, a thumbnail or a link, is that control's: the bubble stays still.
 */ function MessageBubble({ ref, render, ...props }) {
    const touchPress = useTouchPress({
        fill: 'root'
    });
    return useRender({
        defaultTagName: 'div',
        render,
        ref,
        props: {
            ...mergeProps({
                className: styles.bubble,
                onPointerDown: touchPress.onPointerDown
            }, props),
            'data-touch-press': touchPress.touchPressed ? '' : undefined
        }
    });
}
/**
 * Who sent the message: one line, cut with an ellipsis, with an optional leading icon. Labels
 * `Message.Root` with an id Root creates; to label it with an element of yours, set
 * `aria-labelledby` on Root. Renders a `div` with `data-color`; use
 * `render={<button type="button" />}` when the name opens something.
 */ function MessageSender({ ref, render, color, ...props }) {
    const { senderId } = useMessageContext('Message.Sender');
    return useRender({
        defaultTagName: 'div',
        render,
        ref,
        state: {
            color
        },
        props: mergeProps({
            className: styles.sender,
            id: senderId
        }, props)
    });
}
/** What the message answers, as plain text, cut to two lines. Renders a `blockquote`. */ function MessageQuote({ ref, render, children, ...props }) {
    return useRender({
        defaultTagName: 'blockquote',
        render,
        ref,
        props: mergeProps({
            className: styles.quote,
            children: /*#__PURE__*/ jsx("div", {
                className: styles.quoteText,
                children: children
            })
        }, props)
    });
}
/**
 * `Message.Status` and `Message.Time` in the bubble's lower end corner, on the baseline of the
 * text's last line, which keeps room for them; with Show more, on its line. Put it right after
 * `Message.Text`. It takes a line of its own without Root's `time`, with a Time showing children,
 * with other content, or after anything but the text. Renders a `div`.
 */ function MessageInfo({ ref, render, ...props }) {
    return useRender({
        defaultTagName: 'div',
        render,
        ref,
        props: mergeProps({
            className: styles.info
        }, props)
    });
}
/** The clock's drawing: a 12px view box, 1.5px round strokes in the current color. */ const clockSvg = {
    viewBox: '0 0 12 12',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round'
};
const clock = /*#__PURE__*/ jsxs(Fragment, {
    children: [
        /*#__PURE__*/ jsxs("svg", {
            ...clockSvg,
            children: [
                /*#__PURE__*/ jsx("circle", {
                    cx: "6",
                    cy: "6",
                    r: "5.25"
                }),
                /*#__PURE__*/ jsx("line", {
                    x1: "6",
                    y1: "6",
                    x2: "6",
                    y2: "3.75"
                })
            ]
        }),
        /*#__PURE__*/ jsx("svg", {
            ...clockSvg,
            className: styles.hand,
            children: /*#__PURE__*/ jsx("line", {
                x1: "6",
                y1: "6",
                x2: "6",
                y2: "2.5"
            })
        })
    ]
});
/**
 * A 12px clock whose long hand turns once per `semantic.transition.spin`, still with reduced
 * motion. Renders a `span` holding the clock and, on top, the hand in an SVG of its own, which
 * turns on the compositor. Decorative: put it in a `Message.Status` with a `label`.
 */ function MessagePendingIcon({ ref, render, ...props }) {
    return useRender({
        defaultTagName: 'span',
        render,
        ref,
        props: mergeProps({
            className: styles.pendingIcon,
            'aria-hidden': true,
            children: clock
        }, props)
    });
}
/** Whether children render anything: `null`, `undefined` and booleans render nothing. */ function rendersChildren(children) {
    return children !== undefined && children !== null && children !== true && children !== false;
}
/**
 * Root's `time`, or your children instead, in tabular numbers. Only Root's `time` sizes the text's
 * room: with children it renders `data-children`, and Info takes a line of its own. Renders a
 * `time`; pass `dateTime`.
 */ function MessageTime({ ref, render, children, ...props }) {
    const { time } = useMessageContext('Message.Time');
    const own = rendersChildren(children);
    return useRender({
        defaultTagName: 'time',
        render,
        ref,
        props: {
            ...mergeProps({
                className: styles.time,
                children: own ? children : time
            }, props),
            'data-children': own ? '' : undefined
        }
    });
}
/**
 * A row of Icon buttons. In `Message.Root`: beside the bubble, away from its edge; use
 * `density="default"`. In `Message.Footer`: at the line's start, as quiet 16px icons. Renders a
 * `div`.
 */ function MessageActions({ ref, render, ...props }) {
    return useRender({
        defaultTagName: 'div',
        render,
        ref,
        props: mergeProps({
            className: styles.actions
        }, props)
    });
}
/**
 * A line below the message in the time's style. Under a bubble: a short note at its side. Under
 * content without a bubble: `Message.Actions` at its start, `Message.Time` at its end. Renders a
 * `div`.
 */ function MessageFooter({ ref, render, ...props }) {
    return useRender({
        defaultTagName: 'div',
        render,
        ref,
        props: mergeProps({
            className: styles.footer
        }, props)
    });
}
/**
 * A loading message: `Message.Root` and `Message.Bubble` with placeholder lines, as wide as a bubble
 * can be. `className`, `style` and `ref` go to the bubble. Hidden from assistive technology: set
 * `aria-busy` on the conversation.
 */ function MessageSkeleton({ align, lines = 2, className, ...props }) {
    return /*#__PURE__*/ jsx(MessageRoot, {
        align: align,
        "aria-hidden": true,
        children: /*#__PURE__*/ jsx(MessageBubble, {
            className: classes(styles.skeleton, className),
            ...props,
            children: /*#__PURE__*/ jsx(SkeletonText, {
                lines: lines
            })
        })
    });
}

export { MessageActions, MessageBubble, MessageFooter, MessageInfo, MessagePendingIcon, MessageQuote, MessageRoot, MessageSender, MessageSkeleton, MessageTime };
