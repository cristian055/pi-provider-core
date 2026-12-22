import { Input as BaseInput } from '@base-ui/react/input';
import type { ReactNode } from 'react';
declare const inputTypes: readonly ['text', 'search'];
export type SearchDensity = 'compact' | 'default';
export interface SearchProps extends Omit<BaseInput.Props, 'type'> {
    readonly type?: (typeof inputTypes)[number];
    /** Decorative icon before the input. Defaults to a search icon. */
    readonly icon?: ReactNode;
    /** Content after the input, such as a clear button. */
    readonly endAdornment?: ReactNode;
    /** Class name for the outer wrapper; `className` styles the input. */
    readonly rootClassName?: string;
    /** `compact` removes block padding but keeps the default target height. */
    readonly density?: SearchDensity;
}
export declare function Search({ ref, icon, endAdornment, rootClassName, density, className, type, ...props }: SearchProps): import("react").JSX.Element;
export {};
