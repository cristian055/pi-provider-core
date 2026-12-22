import { Input as BaseInput } from '@base-ui/react/input';
export type { InputState, InputChangeEventReason, InputChangeEventDetails, } from '@base-ui/react/input';
declare const inputTypes: readonly ['text', 'email', 'password', 'tel', 'url'];
export type InputType = (typeof inputTypes)[number];
export interface InputProps extends Omit<BaseInput.Props, 'type'> {
    /** Text-like input types. Other types throw; use Search for `search`. */
    readonly type?: InputType;
}
export declare function Input({ ref, className, type, ...props }: InputProps): import("react").JSX.Element;
