import { useRender } from '@base-ui/react/use-render';
import type { ReactNode } from 'react';
export interface CardProps extends Omit<useRender.ComponentProps<'div'>, 'children'> {
    /** Names the metric, such as "Active projects". Ignored when `children` is set. */
    readonly label?: ReactNode;
    /** The metric, such as a count. Ignored when `children` is set. */
    readonly value?: ReactNode;
    /** Supporting text below the metric. Ignored when `children` is set. */
    readonly description?: ReactNode;
    /** Adds inner padding. Set `false` for edge-to-edge content. */
    readonly padded?: boolean;
    /** Custom content, replacing the metric layout. */
    readonly children?: ReactNode;
}
/**
 * A padded block for related content. Renders a `div` by default; render an `<a>` to make the whole
 * card a link, which gets hover and focus styles.
 */
export declare function Card({ ref, render, label, value, description, padded, children, ...props }: CardProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
