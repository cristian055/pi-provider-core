import { useRender } from '@base-ui/react/use-render';
export interface FileCardMediaProps extends useRender.ComponentProps<'div'> {
    /** The label of the button that shows the whole content. */
    readonly showMoreLabel?: string | undefined;
    /** The label of the button that cuts it again. */
    readonly showLessLabel?: string | undefined;
    /** The text in place of the content while the Root's `status` is `error`. */
    readonly errorLabel?: string | undefined;
}
/**
 * The file itself below the header, such as an image, a drawing or an HTML page in an `iframe`,
 * as wide as the card. Up to `semantic.dimension.size.maxHeight.fileCard.media` tall, and never
 * taller than 70% of the window: taller content fades out at the bottom, with Show more below.
 * Only the height is limited, so find in page and assistive technology get the whole content.
 * When the focus moves to an element past the cut, Media shows the whole content, as Show more
 * does. An `img` fills the width. Renders a rule, a `div` and the button.
 */
export declare function FileCardMedia({ ref, render, showMoreLabel, showLessLabel, errorLabel, id, children, ...props }: FileCardMediaProps): import("react").JSX.Element;
