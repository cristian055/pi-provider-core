import type { ReactNode } from 'react';
interface ButtonContentProps {
    readonly iconStart: ReactNode;
    readonly iconEnd: ReactNode;
    readonly children: ReactNode;
}
/** The label between the decorative icons of Button and ButtonLink. */
export declare function ButtonContent({ iconStart, iconEnd, children }: ButtonContentProps): import("react").JSX.Element;
export {};
