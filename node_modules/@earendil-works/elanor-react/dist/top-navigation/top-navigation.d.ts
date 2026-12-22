import { Button as BaseButton } from '@base-ui/react/button';
import type { AnchorHTMLAttributes, HTMLAttributes, Ref } from 'react';
export interface TopNavigationRootProps extends HTMLAttributes<HTMLElement> {
    readonly ref?: Ref<HTMLElement> | undefined;
}
export declare function TopNavigationRoot({ ref, className, ...props }: TopNavigationRootProps): import("react").JSX.Element;
export interface TopNavigationIdentityProps extends HTMLAttributes<HTMLDivElement> {
    readonly ref?: Ref<HTMLDivElement> | undefined;
}
export declare function TopNavigationIdentity({ ref, className, ...props }: TopNavigationIdentityProps): import("react").JSX.Element;
export interface TopNavigationNavigationProps extends HTMLAttributes<HTMLDivElement> {
    readonly ref?: Ref<HTMLDivElement> | undefined;
}
export declare function TopNavigationNavigation({ ref, className, ...props }: TopNavigationNavigationProps): import("react").JSX.Element;
export interface TopNavigationLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
    readonly ref?: Ref<HTMLAnchorElement> | undefined;
    /**
     * Marks the current page or section with `aria-current="page"`. Router links that set
     * `aria-current` themselves need no `active`.
     */
    readonly active?: boolean;
}
/** A link in the bar's navigation. */
export declare function TopNavigationLink({ ref, active, className, children, ...props }: TopNavigationLinkProps): import("react").JSX.Element;
export interface TopNavigationActionsProps extends HTMLAttributes<HTMLDivElement> {
    readonly ref?: Ref<HTMLDivElement> | undefined;
}
export declare function TopNavigationActions({ ref, className, ...props }: TopNavigationActionsProps): import("react").JSX.Element;
export interface TopNavigationActionButtonProps extends BaseButton.Props {
}
/** An icon button in the bar, styled like the menu's trigger. Name it with `aria-label`. */
export declare function TopNavigationActionButton({ ref, type, className, ...props }: TopNavigationActionButtonProps): import("react").JSX.Element;
