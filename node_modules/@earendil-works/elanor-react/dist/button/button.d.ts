import { Button as BaseButton } from '@base-ui/react/button';
import type { ReactNode } from 'react';
export type { ButtonState } from '@base-ui/react/button';
export type ButtonHierarchy = 'primary' | 'secondary' | 'tertiary';
export type ButtonSemantic = 'neutral' | 'negative' | 'positive';
export type ButtonDensity = 'compact' | 'default';
export interface ButtonProps extends BaseButton.Props {
    /** Visual emphasis. Use one `primary` button per view. */
    readonly hierarchy?: ButtonHierarchy;
    /** `negative` for destructive actions, `positive` for confirming ones. */
    readonly semantic?: ButtonSemantic;
    /** `compact` removes block padding but keeps the default target height. */
    readonly density?: ButtonDensity;
    /** Decorative icon before the label. */
    readonly iconStart?: ReactNode;
    /** Decorative icon after the label. */
    readonly iconEnd?: ReactNode;
    /** Disables the button while an action runs, keeps it focusable, and sets `aria-busy`. */
    readonly pending?: boolean;
}
/**
 * Triggers an action, such as saving a form or opening a dialog. Renders `data-touch-press` while a
 * finger is on it.
 */
export declare function Button({ ref, hierarchy, semantic, density, iconStart, iconEnd, pending, disabled, focusableWhenDisabled, type, className, children, ...props }: ButtonProps): import("react").JSX.Element;
