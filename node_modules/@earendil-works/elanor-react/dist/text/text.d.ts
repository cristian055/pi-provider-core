import { useRender } from '@base-ui/react/use-render';
export interface TextProps extends useRender.ComponentProps<'p'> {
}
export declare function Text({ ref, render, ...props }: TextProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
