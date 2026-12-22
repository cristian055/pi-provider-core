import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import type { ComponentPropsWithRef } from 'react';
export type { CheckboxRootState, CheckboxRootChangeEventReason, CheckboxRootChangeEventDetails, CheckboxIndicatorState, } from '@base-ui/react/checkbox';
export type { CheckboxGroupState, CheckboxGroupProps, CheckboxGroupChangeEventReason, CheckboxGroupChangeEventDetails, } from '@base-ui/react/checkbox-group';
export type CheckboxRootProps = ComponentPropsWithRef<typeof BaseCheckbox.Root>;
export type CheckboxIndicatorProps = BaseCheckbox.Indicator.Props;
export declare function CheckboxRoot({ ref, className, ...props }: CheckboxRootProps): import("react").JSX.Element;
export declare function CheckboxIndicator({ ref, className, children, keepMounted, ...props }: CheckboxIndicatorProps): import("react").JSX.Element;
