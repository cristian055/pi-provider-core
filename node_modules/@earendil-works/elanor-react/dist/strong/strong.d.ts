import type { HTMLAttributes, Ref } from 'react';
export interface StrongProps extends HTMLAttributes<HTMLElement> {
    readonly ref?: Ref<HTMLElement> | undefined;
}
/** Text of strong importance within running text. */
export declare function Strong({ ref, className, ...props }: StrongProps): import("react").JSX.Element;
