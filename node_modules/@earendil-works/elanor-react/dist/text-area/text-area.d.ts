import { Field as BaseField } from '@base-ui/react/field';
import type { ComponentPropsWithRef } from 'react';
export interface TextAreaProps extends Omit<ComponentPropsWithRef<'textarea'>, 'className' | 'style'> {
    readonly className?: BaseField.Control.Props['className'];
    readonly style?: BaseField.Control.Props['style'];
    /** Called with the new value on each change. */
    readonly onValueChange?: BaseField.Control.Props['onValueChange'];
    /** Uses the code typeface, for input such as JSON or configuration. */
    readonly monospace?: boolean;
}
export declare function TextArea({ ref, className, style, value, defaultValue, onValueChange, monospace, id, name, disabled, autoFocus, 'aria-describedby': ariaDescribedBy, 'aria-invalid': ariaInvalid, ...props }: TextAreaProps): import("react").JSX.Element;
