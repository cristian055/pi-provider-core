import { Radio as BaseRadio, type RadioRootProps } from '@base-ui/react/radio';
export type { RadioRootState, RadioRootProps, RadioIndicatorState } from '@base-ui/react/radio';
export type { RadioGroupState, RadioGroupProps, RadioGroupChangeEventReason, RadioGroupChangeEventDetails, } from '@base-ui/react/radio-group';
export type RadioIndicatorProps = BaseRadio.Indicator.Props;
export declare function RadioRoot<Value>({ ref, className, ...props }: RadioRootProps<Value>): React.JSX.Element;
export declare function RadioIndicator({ ref, className, ...props }: RadioIndicatorProps): import("react").JSX.Element;
