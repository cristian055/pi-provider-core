import { Button as BaseButton } from '@base-ui/react/button';
import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible';
import { useRender } from '@base-ui/react/use-render';
import { type ReactNode } from 'react';
export type NoticeSemantic = 'information' | 'warning' | 'negative';
export interface NoticeRootProps extends BaseCollapsible.Root.Props {
    /**
     * The kind of event: `information`, `warning` or `negative`. Sets the fill, the colors and the
     * Icon's sign. A change blends the colors.
     */
    readonly semantic?: NoticeSemantic | undefined;
    /**
     * Whether what the notice is about still goes on, such as a request trying again. A glint
     * drifts across the fill while it is, and the Progress fades out.
     */
    readonly active?: boolean | undefined;
    /**
     * Whether the notice reaches the page while the person watches. With `false`, such as for
     * history or a conversation opened again, it doesn't fade in and announces nothing.
     */
    readonly live?: boolean | undefined;
    /**
     * Called once after a person presses `Notice.Close` and the notice has faded out and closed its
     * space. Stop rendering the notice here and move focus, such as to your composer.
     */
    readonly onClose?: (() => void) | undefined;
}
/**
 * A tinted callout about an event in a conversation that a person may act on, such as an error
 * with Try again. Holds, in this order, a `Notice.Icon`, a `Notice.Title` or `Notice.Trigger`,
 * optional `Notice.Actions` or a `Notice.Count`, an optional `Notice.Close` and an optional
 * `Notice.Detail`. Renders a Base UI Collapsible root, a `div` without a role, with
 * `data-semantic`, `data-active`, `data-live` while it can fade in, `data-closing` while it fades
 * out and closes its space, and Collapsible's `data-open` or `data-closed` for the Detail.
 *
 * While `live`, announces politely what changes, with words from the page; the docs page's History
 * section lists when. Don't put notices in a live region: they would be read twice.
 */
export declare function NoticeRoot({ ref, semantic, active, live, onClose, className, children, ...props }: NoticeRootProps): import("react").JSX.Element;
export interface NoticeIconProps extends useRender.ComponentProps<'span'> {
}
/**
 * The sign before the title, hidden from screen readers: the title tells it. Without children,
 * the sign of the Root's `semantic` (information, warning or error), which cross-fades when it
 * changes. Pass an icon as its child to show another, such as `SyncIcon` while a request tries
 * again. Renders a `span`.
 */
export declare function NoticeIcon({ ref, render, children, ...props }: NoticeIconProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface NoticeTitleProps extends useRender.ComponentProps<'div'> {
}
/**
 * What happened, in a few words, such as "Overloaded". Wraps onto more lines and is never cut
 * short. Use `Notice.Trigger` instead when the notice has a `Notice.Detail`. Renders a `div`.
 */
export declare function NoticeTitle({ ref, render, ...props }: NoticeTitleProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface NoticeTriggerProps extends BaseCollapsible.Trigger.Props {
}
/**
 * The title as a button that opens and closes the `Notice.Detail`, with an arrow after its last
 * word that turns while the Detail is open. Use it instead of `Notice.Title`. Renders a `div` that
 * lays out the title, holding a Base UI `Collapsible.Trigger`: a `button` that gets your props,
 * `ref` and `render`.
 */
export declare function NoticeTrigger({ className, children, ...props }: NoticeTriggerProps): import("react").JSX.Element;
export interface NoticeActionsProps extends useRender.ComponentProps<'div'> {
}
/**
 * Holds one or two `Notice.Action`s at the end of the title's first line. When less than
 * `semantic.dimension.size.minWidth.notice.title` is left for the title beside them, they move to
 * a row below it, lined up with its words. Renders a `div`.
 */
export declare function NoticeActions({ ref, render, ...props }: NoticeActionsProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface NoticeActionProps extends BaseButton.Props {
}
/**
 * Something a person can do about the event, such as Try again: a text button in the notice's
 * colors that fills under the pointer and while pressed. Renders a `button` with `type="button"`
 * and `data-touch-press` while a finger is on it.
 */
export declare function NoticeAction({ ref, type, className, ...props }: NoticeActionProps): import("react").JSX.Element;
export interface NoticeCountProps extends useRender.ComponentProps<'span'> {
    /** Your words for the wait, such as "Trying again in 8s". Notice doesn't format time. */
    readonly children?: ReactNode;
}
/**
 * How long until something happens, such as "Trying again in 8s", in place of the Actions, in
 * tabular figures. Announced when it appears on a mounted notice and when the Root's `active`
 * turns on or off, never as its number changes. Renders a `span`.
 */
export declare function NoticeCount({ ref, render, ...props }: NoticeCountProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface NoticeProgressProps extends useRender.ComponentProps<'span'> {
    /** When the wait started, in milliseconds since the epoch, as `Date.now()` gives it. */
    readonly start: number;
    /** When the wait ends, in milliseconds since the epoch, as `Date.now()` gives it. */
    readonly end: number;
}
/**
 * A shade that grows across the fill from `start` to `end`, behind the content, hidden from
 * screen readers. Mounted during the wait, such as after a page opens, it starts at the share
 * that's over. Fades out when the Root turns `active`. Draws nothing when `end` isn't after
 * `start`, when a person prefers reduced motion, and in forced colors. Renders a `span`.
 */
export declare function NoticeProgress({ ref, render, start, end, ...props }: NoticeProgressProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | null;
export interface NoticeCloseProps extends BaseButton.Props {
}
/**
 * Closes the notice: it fades out, its space closes, then the Root calls `onClose`. Give the Root
 * an `onClose` that stops rendering the notice: Close only hides it. Sits at the end of the first
 * line. Named "Close" unless you set `aria-label`. Renders a `button` with
 * `type="button"` and `data-touch-press` while a finger is on it.
 */
export declare function NoticeClose({ ref, type, className, children, 'aria-label': ariaLabel, ...props }: NoticeCloseProps): import("react").JSX.Element;
export interface NoticeDetailProps extends BaseCollapsible.Panel.Props {
}
/**
 * More about the event below the title, such as its cause and an error code, in smaller,
 * secondary text and lined up with the title. Opened by `Notice.Trigger`; grows and shrinks, and
 * isn't in the page while closed. Put paragraphs in it, and codes in `code`. Renders a Base UI
 * `Collapsible.Panel` holding a `div`.
 */
export declare function NoticeDetail({ className, children, ...props }: NoticeDetailProps): import("react").JSX.Element;
