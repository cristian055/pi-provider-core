import type { ComponentPropsWithoutRef, Ref } from 'react';
export interface KeyValueInlineProps extends ComponentPropsWithoutRef<'dl'> {
    readonly ref?: Ref<HTMLDListElement> | undefined;
}
export interface KeyValueGridProps extends ComponentPropsWithoutRef<'dl'> {
    readonly ref?: Ref<HTMLDListElement> | undefined;
}
export interface KeyValueKeyProps extends ComponentPropsWithoutRef<'dt'> {
    readonly ref?: Ref<HTMLElement> | undefined;
}
export interface KeyValueValueProps extends ComponentPropsWithoutRef<'dd'> {
    readonly ref?: Ref<HTMLElement> | undefined;
}
export declare function KeyValueInline({ ref, className, ...props }: KeyValueInlineProps): import("react").JSX.Element;
export declare function KeyValueGrid({ ref, className, ...props }: KeyValueGridProps): import("react").JSX.Element;
export declare function KeyValueKey({ ref, children, className, ...props }: KeyValueKeyProps): import("react").JSX.Element;
export declare function KeyValueValue({ ref, className, ...props }: KeyValueValueProps): import("react").JSX.Element;
