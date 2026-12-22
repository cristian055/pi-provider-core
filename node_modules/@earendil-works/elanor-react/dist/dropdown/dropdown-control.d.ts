import { Button as BaseButton } from '@base-ui/react/button';
import type { BaseUIChangeEventDetails } from '@base-ui/react/types';
import { type HTMLAttributes, type MouseEvent, type Ref, type RefObject } from 'react';
/** What Root's `onValueChange` receives: an array with `multiple`, otherwise a value or `null`. */
export type DropdownRootChangedValue<Value, Multiple extends boolean | undefined> = (Multiple extends true ? Value[] : Value) | (Multiple extends true ? never : null);
/** The details Root's `onValueChange` receives when Clear clears the value. */
export type DropdownClearPressDetails = BaseUIChangeEventDetails<'clear-press'>;
interface ClearContextValue {
    /** The value is the one Clear sets, so there's nothing to clear. */
    readonly cleared: boolean;
    /** How many values are selected: 0 or 1, or any number with `multiple`. */
    readonly selectedCount: number;
    /** The Root is disabled or read-only. */
    readonly disabled: boolean;
    /** Sets the clear value through the Root's `onValueChange`, then focuses the trigger. */
    readonly clear: (event: MouseEvent<HTMLElement>) => void;
    readonly triggerRef: RefObject<HTMLButtonElement | null>;
}
export declare const ClearContext: import("react").Context<ClearContextValue | null>;
export declare function useClearContext(part: string): ClearContextValue;
/** One value, several with `multiple`, or none. */
type Selection<Item> = Item | readonly Item[] | null;
interface ClearableValueOptions<Item, Value extends Selection<Item>, NextValue extends Value, Details> {
    readonly value: Value | undefined;
    readonly defaultValue: Value | undefined;
    /** `null`, or an empty array with `multiple`. */
    readonly emptyValue: NextValue;
    /** What Clear sets instead of the empty value, such as a filter's default. */
    readonly clearValue: NextValue | undefined;
    readonly isItemEqualToValue: ((itemValue: Item, value: Item) => boolean) | undefined;
    readonly disabled: boolean;
    readonly onValueChange: ((value: NextValue, details: Details | DropdownClearPressDetails) => void) | undefined;
}
/**
 * Owns the Root's value so Clear can clear it. Base UI has no way to set an uncontrolled value
 * from outside, so an uncontrolled Root keeps its value here and passes it to Base UI controlled.
 */
export declare function useClearableValue<Item, Value extends Selection<Item>, NextValue extends Value, Details extends {
    readonly isCanceled: boolean;
}>({ value: valueProp, defaultValue, emptyValue, clearValue, isItemEqualToValue, disabled, onValueChange, }: ClearableValueOptions<Item, Value, NextValue, Details>): {
    value: Value;
    changeValue: (next: NextValue, details: Details | DropdownClearPressDetails) => void;
    context: ClearContextValue;
};
export interface DropdownControlProps extends HTMLAttributes<HTMLDivElement> {
    readonly ref?: Ref<HTMLDivElement> | undefined;
}
/**
 * Joins the trigger and Clear in one fill. `data-has-value` is set while a value is selected.
 */
export declare function DropdownControl({ ref, className, ...props }: DropdownControlProps): import("react").JSX.Element;
export interface DropdownValueCountProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
    readonly ref?: Ref<HTMLSpanElement> | undefined;
    /**
     * How many values to count, shown as "+2". Nothing renders below 1.
     * @default the selected values after the first
     */
    readonly count?: number | undefined;
    /** What screen readers read instead of "+2", such as "and 2 more". */
    readonly label?: ((count: number) => string) | undefined;
}
/** A muted count of the selected values after the first, such as "+2". */
export declare function DropdownValueCount({ ref, count: countProp, label, className, ...props }: DropdownValueCountProps): import("react").JSX.Element | null;
export interface DropdownClearProps extends Omit<BaseButton.Props, 'aria-label'> {
    /** Names the button, such as "Clear Status filter". */
    readonly 'aria-label': string;
}
/**
 * Clears the value, to none or Root's `clearValue`, and focuses the trigger. Renders only while
 * there's something to clear. Put it after the trigger, inside Control.
 */
export declare function DropdownClear({ ref, className, children, disabled, type, onClick, ...props }: DropdownClearProps): import("react").JSX.Element | null;
export {};
