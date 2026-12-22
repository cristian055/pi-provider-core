import { useRender } from '@base-ui/react/use-render';
import type { LiHTMLAttributes, Ref } from 'react';
export interface ListRootProps extends useRender.ComponentProps<'ul'> {
}
/** A bulleted list of items. Renders `ul` by default; use `render={<ol />}` for a numbered list. */
export declare function ListRoot({ ref, render, ...props }: ListRootProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export interface ListItemProps extends LiHTMLAttributes<HTMLLIElement> {
    readonly ref?: Ref<HTMLLIElement> | undefined;
}
/** One item of a list. Nest a `List.Root` inside for a sublist. */
export declare function ListItem({ ref, className, ...props }: ListItemProps): import("react").JSX.Element;
