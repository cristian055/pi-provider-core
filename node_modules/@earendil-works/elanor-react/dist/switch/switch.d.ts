import { Switch as BaseSwitch } from '@base-ui/react/switch';
import type { ComponentPropsWithRef } from 'react';
export type { SwitchRootState, SwitchRootChangeEventReason, SwitchRootChangeEventDetails, SwitchThumbState, } from '@base-ui/react/switch';
export type SwitchRootProps = ComponentPropsWithRef<typeof BaseSwitch.Root>;
export type SwitchThumbProps = BaseSwitch.Thumb.Props;
export declare function SwitchRoot({ ref, className, ...props }: SwitchRootProps): import("react").JSX.Element;
export declare function SwitchThumb({ ref, className, ...props }: SwitchThumbProps): import("react").JSX.Element;
