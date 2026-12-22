import type { LabelHTMLAttributes, ReactNode, Ref } from 'react';
export interface SelectionControlAndLabelProps extends Omit<LabelHTMLAttributes<HTMLLabelElement>, 'children'> {
    readonly ref?: Ref<HTMLLabelElement> | undefined;
    /** A Checkbox, Radio, or Switch. */
    readonly control: ReactNode;
    /** The label text. */
    readonly children: ReactNode;
}
export declare function SelectionControlAndLabel({ ref, control, children, className, ...props }: SelectionControlAndLabelProps): import("react").JSX.Element;
