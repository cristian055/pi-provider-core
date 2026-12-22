import { useRender } from '@base-ui/react/use-render';
export type MessageAlign = 'start' | 'end';
export interface MessageRootState {
    readonly align: MessageAlign;
    readonly pending: boolean;
}
export interface MessageRootProps extends useRender.ComponentProps<'article', MessageRootState> {
    /** `end` for the reader's own messages, `start` for the rest. Actions and Footer follow it. */
    readonly align?: MessageAlign | undefined;
    /** The message isn't part of the conversation yet: the bubble fades. */
    readonly pending?: boolean | undefined;
    /**
     * The shown time, formatted by you, such as `"14:32"`. `Message.Time` renders it, and it sizes
     * the room the text keeps for Info.
     */
    readonly time?: string | undefined;
}
/**
 * One message, filling its row: a `Message.Bubble` with `Message.Actions` beside it and a
 * `Message.Footer` below, and nothing else; or content without a bubble, such as an answer, with
 * a Footer. Renders an `article` announced as "{name}, message": the name is your `aria-label`,
 * else the `Message.Sender`'s text. `aria-roledescription` defaults to "message"; pass one in the
 * reader's language. Renders `data-align`, `data-pending`, and `data-time` while it has a `time`.
 */
export declare function MessageRoot({ ref, render, align, pending, time, ...props }: MessageRootProps): import("react").JSX.Element;
export interface MessageBubbleProps extends useRender.ComponentProps<'div'> {
}
/**
 * The message's frame: as wide as its content, at most 85% of the row and
 * `semantic.dimension.size.maxWidth.content.small`. Prose inside takes the UI typeface, and a
 * `Skeleton` inside shows on its fill. Renders a `div`; render it as a `ContextMenu.Trigger` for
 * the message's menu. On touch screens it gives under a finger (`data-touch-press`) and grows
 * while its menu is open (`data-popup-open`). A press on a button or link inside it, such as a
 * chip, a thumbnail or a link, is that control's: the bubble stays still.
 */
export declare function MessageBubble({ ref, render, ...props }: MessageBubbleProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
/** One of the six sender colors, `semantic.color.text.message.sender.1` to `.6`. */
export type MessageSenderColor = 1 | 2 | 3 | 4 | 5 | 6;
export interface MessageSenderState {
    readonly color: MessageSenderColor | undefined;
}
export interface MessageSenderProps extends Omit<useRender.ComponentProps<'div', MessageSenderState>, 'color' | 'id'> {
    /** The sender's color. Without it, the name is in the secondary text color. */
    readonly color?: MessageSenderColor | undefined;
}
/**
 * Who sent the message: one line, cut with an ellipsis, with an optional leading icon. Labels
 * `Message.Root` with an id Root creates; to label it with an element of yours, set
 * `aria-labelledby` on Root. Renders a `div` with `data-color`; use
 * `render={<button type="button" />}` when the name opens something.
 */
export declare function MessageSender({ ref, render, color, ...props }: MessageSenderProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface MessageQuoteProps extends useRender.ComponentProps<'blockquote'> {
}
/** What the message answers, as plain text, cut to two lines. Renders a `blockquote`. */
export declare function MessageQuote({ ref, render, children, ...props }: MessageQuoteProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface MessageInfoProps extends useRender.ComponentProps<'div'> {
}
/**
 * `Message.Status` and `Message.Time` in the bubble's lower end corner, on the baseline of the
 * text's last line, which keeps room for them; with Show more, on its line. Put it right after
 * `Message.Text`. It takes a line of its own without Root's `time`, with a Time showing children,
 * with other content, or after anything but the text. Renders a `div`.
 */
export declare function MessageInfo({ ref, render, ...props }: MessageInfoProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface MessagePendingIconProps extends Omit<useRender.ComponentProps<'span'>, 'children'> {
}
/**
 * A 12px clock whose long hand turns once per `semantic.transition.spin`, still with reduced
 * motion. Renders a `span` holding the clock and, on top, the hand in an SVG of its own, which
 * turns on the compositor. Decorative: put it in a `Message.Status` with a `label`.
 */
export declare function MessagePendingIcon({ ref, render, ...props }: MessagePendingIconProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface MessageTimeProps extends useRender.ComponentProps<'time'> {
}
/**
 * Root's `time`, or your children instead, in tabular numbers. Only Root's `time` sizes the text's
 * room: with children it renders `data-children`, and Info takes a line of its own. Renders a
 * `time`; pass `dateTime`.
 */
export declare function MessageTime({ ref, render, children, ...props }: MessageTimeProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface MessageActionsProps extends useRender.ComponentProps<'div'> {
}
/**
 * A row of Icon buttons. In `Message.Root`: beside the bubble, away from its edge; use
 * `density="default"`. In `Message.Footer`: at the line's start, as quiet 16px icons. Renders a
 * `div`.
 */
export declare function MessageActions({ ref, render, ...props }: MessageActionsProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface MessageFooterProps extends useRender.ComponentProps<'div'> {
}
/**
 * A line below the message in the time's style. Under a bubble: a short note at its side. Under
 * content without a bubble: `Message.Actions` at its start, `Message.Time` at its end. Renders a
 * `div`.
 */
export declare function MessageFooter({ ref, render, ...props }: MessageFooterProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface MessageSkeletonProps extends Omit<MessageBubbleProps, 'children'> {
    /** As `Message.Root`'s. */
    readonly align?: MessageAlign | undefined;
    /** The placeholder's lines; the last is shorter. */
    readonly lines?: number | undefined;
}
/**
 * A loading message: `Message.Root` and `Message.Bubble` with placeholder lines, as wide as a bubble
 * can be. `className`, `style` and `ref` go to the bubble. Hidden from assistive technology: set
 * `aria-busy` on the conversation.
 */
export declare function MessageSkeleton({ align, lines, className, ...props }: MessageSkeletonProps): import("react").JSX.Element;
