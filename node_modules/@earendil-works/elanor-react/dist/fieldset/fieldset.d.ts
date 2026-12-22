import { Fieldset as BaseFieldset } from '@base-ui/react/fieldset';
export type { FieldsetRootState, FieldsetLegendState } from '@base-ui/react/fieldset';
export type FieldsetRootProps = BaseFieldset.Root.Props;
export type FieldsetLegendProps = BaseFieldset.Legend.Props;
export declare function FieldsetRoot({ ref, className, ...props }: FieldsetRootProps): import("react").JSX.Element;
export declare function FieldsetLegend({ ref, className, ...props }: FieldsetLegendProps): import("react").JSX.Element;
