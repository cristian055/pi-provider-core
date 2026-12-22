import { useRender } from '@base-ui/react/use-render';
export type ContainerWidth = 'capped' | 'full';
export interface ContainerProps extends useRender.ComponentProps<'div'> {
    /** `capped` limits content to 1216px; `full` removes the cap. Both keep the gutters. */
    readonly width?: ContainerWidth;
}
export declare function Container({ ref, width, render, ...props }: ContainerProps): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
