import { useRender } from '@base-ui/react/use-render';
export interface MentionProps extends useRender.ComponentProps<'span'> {
}
/**
 * A person or an agent named in text, such as "@ann", in the information fill. Renders a `span`
 * with `data-mention`, as tall as its text and centred in the line. Stays on one line, at most
 * three quarters of its container, and its text is cut with an ellipsis.
 */
export declare function Mention({ ref, render, children, ...props }: MentionProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
