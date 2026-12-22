import type { HTMLAttributes, Ref } from 'react';
export interface EmphasisProps extends HTMLAttributes<HTMLElement> {
    readonly ref?: Ref<HTMLElement> | undefined;
}
/** Stressed emphasis within running text. */
export declare function Emphasis({ ref, className, ...props }: EmphasisProps): import("react").JSX.Element;
