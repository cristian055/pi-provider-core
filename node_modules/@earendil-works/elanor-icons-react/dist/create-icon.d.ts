/*! @license Apache-2.0 */
import { type ForwardRefExoticComponent, type RefAttributes, type SVGProps } from 'react';
export interface IconProps extends SVGProps<SVGSVGElement> {
    /** Width and height, unless `width` or `height` is given. Defaults to 20. */
    size?: number | string;
}
export type IconComponent = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>;
/** An icon is decorative (`aria-hidden`) unless it is named with `aria-label` or `aria-labelledby`. */
export declare function createIcon(displayName: string, viewBox: string, d: string): IconComponent;
