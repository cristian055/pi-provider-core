import { useRender } from '@base-ui/react/use-render';
export interface MessageTextState {
    /** Longer than 12 lines. */
    readonly truncated: boolean;
    /** A cut text is shown whole. */
    readonly expanded: boolean;
}
export interface MessageTextProps extends useRender.ComponentProps<'div', MessageTextState> {
    /** The button that shows a cut text whole. */
    readonly showMoreLabel?: string | undefined;
    /** The button that cuts it again. */
    readonly showLessLabel?: string | undefined;
}
/**
 * Any content: text, Chips, Mentions, `Message.Quote`. Past 12 lines it shows 12, the last fading
 * out, with Show more below. Only the height is limited, so find in page, copying and assistive
 * technology get the whole text. When the focus moves to a link or a control past the cut, the
 * whole text shows, as with Show more. Renders a `div` with `data-truncated` and `data-expanded`,
 * followed by the button.
 */
export declare function MessageText({ ref, render, showMoreLabel, showLessLabel, id, children, ...props }: MessageTextProps): import("react").JSX.Element;
