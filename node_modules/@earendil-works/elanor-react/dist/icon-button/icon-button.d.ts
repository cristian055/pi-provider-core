import { Button as BaseButton } from '@base-ui/react/button';
export type IconButtonDensity = 'compact' | 'default';
export type IconButtonHierarchy = 'tertiary' | 'primary' | 'secondary';
export type IconButtonSemantic = 'neutral' | 'information' | 'negative' | 'positive';
export interface IconButtonProps extends BaseButton.Props {
    /** `compact`, the default, fits the fill to the icon; `default` is the medium size, as tall as a default Button. */
    readonly density?: IconButtonDensity;
    /** Visual emphasis. Use one `primary` button per view. */
    readonly hierarchy?: IconButtonHierarchy;
    /**
     * The hue of the icon and the fill. `neutral`, the default, is the interface's own.
     * Use `information` with `hierarchy="tertiary"` to emphasize an action without a solid fill.
     * Use `negative` for destructive actions and `positive` for confirming ones.
     */
    readonly semantic?: IconButtonSemantic;
}
/**
 * A button that shows only an icon. Needs an `aria-label`. Renders `data-density`,
 * `data-hierarchy`, `data-semantic`, `data-touch-press` while a finger is on it, and
 * `data-icon-button`, through which containers style it.
 */
export declare function IconButton({ ref, density, hierarchy, semantic, disabled, type, className, ...props }: IconButtonProps): import("react").JSX.Element;
