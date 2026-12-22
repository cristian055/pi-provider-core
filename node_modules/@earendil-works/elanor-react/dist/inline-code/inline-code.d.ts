import { useRender } from '@base-ui/react/use-render';
export type InlineCodeVariant = 'soft' | 'plain';
export interface InlineCodeProps extends useRender.ComponentProps<'code'> {
    /** Visual treatment. `plain` removes the fill.
     * @default 'soft'
     */
    readonly variant?: InlineCodeVariant | undefined;
}
/** Code within running text. Renders `code` by default. */
export declare function InlineCode({ ref, render, variant, ...props }: InlineCodeProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
