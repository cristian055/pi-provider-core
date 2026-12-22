import type { HTMLAttributes, Ref } from 'react';
export type StackDirection = 'row' | 'column';
export type StackGap = 'xxSmall' | 'xSmall' | 'small' | 'medium' | 'large' | 'xLarge' | 'auto';
export type StackAlign = 'start' | 'center' | 'end' | 'stretch';
export type StackWrap = 'wrap' | 'nowrap';
export interface StackProps extends HTMLAttributes<HTMLDivElement> {
    readonly ref?: Ref<HTMLDivElement> | undefined;
    /** Main axis: `column` stacks vertically, `row` horizontally. */
    readonly direction?: StackDirection;
    /** Space between children. `auto` puts free space between them, at least the `medium` gap. */
    readonly gap?: StackGap;
    /** Cross-axis alignment. `stretch` makes children fill the cross axis. */
    readonly align?: StackAlign;
    /** Whether children wrap onto new lines when space runs out. */
    readonly wrap?: StackWrap;
}
export declare function Stack({ ref, direction, gap, align, wrap, className, ...props }: StackProps): import("react").JSX.Element;
