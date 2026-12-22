import { OTPField as BaseOTPField } from '@base-ui/react/otp-field';
export type { OTPFieldRootState, OTPFieldRootChangeEventReason, OTPFieldRootChangeEventDetails, OTPFieldRootCompleteEventReason, OTPFieldRootCompleteEventDetails, OTPFieldRootInvalidEventReason, OTPFieldRootInvalidEventDetails, OTPFieldInputState, } from '@base-ui/react/otp-field';
export type OTPFieldRootProps = BaseOTPField.Root.Props;
export type OTPFieldValidationType = BaseOTPField.Root.ValidationType;
export type OTPFieldInputProps = BaseOTPField.Input.Props;
export type OTPFieldSeparatorProps = BaseOTPField.Separator.Props;
/** Groups the slots and owns the value. Render one `Input` per character of `length`. */
export declare function OTPFieldRoot({ ref, className, ...props }: OTPFieldRootProps): import("react").JSX.Element;
/** One character slot. Label every slot after the first, for example "Character 2 of 6". */
export declare function OTPFieldInput({ ref, className, ...props }: OTPFieldInputProps): import("react").JSX.Element;
/** Splits the slots into groups, such as 123–456. */
export declare function OTPFieldSeparator({ ref, className, ...props }: OTPFieldSeparatorProps): import("react").JSX.Element;
