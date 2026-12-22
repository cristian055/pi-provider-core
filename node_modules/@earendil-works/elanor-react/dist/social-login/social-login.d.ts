import { Button as BaseButton } from '@base-ui/react/button';
import type { ReactNode } from 'react';
export interface SocialLoginProps extends BaseButton.Props {
    /** The provider's logo, before the label. */
    readonly icon?: ReactNode;
}
export declare function SocialLogin({ ref, icon, children, className, type, ...props }: SocialLoginProps): import("react").JSX.Element;
