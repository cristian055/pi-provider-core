import type { HTMLAttributes, Ref } from 'react';
export interface PageProps extends HTMLAttributes<HTMLDivElement> {
    readonly ref?: Ref<HTMLDivElement> | undefined;
}
export declare function Page({ ref, className, ...props }: PageProps): import("react").JSX.Element;
