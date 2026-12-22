import { Meter as BaseMeter } from '@base-ui/react/meter';
import type { ComponentPropsWithRef } from 'react';
export type MeterSemantic = 'neutral' | 'warning' | 'negative';
export interface MeterRootProps extends ComponentPropsWithRef<typeof BaseMeter.Root> {
    /** Indicator color. `warning` and `negative` flag a value near or past a limit. */
    readonly semantic?: MeterSemantic;
}
export type MeterLabelProps = ComponentPropsWithRef<typeof BaseMeter.Label>;
export type MeterTrackProps = ComponentPropsWithRef<typeof BaseMeter.Track>;
export type MeterIndicatorProps = ComponentPropsWithRef<typeof BaseMeter.Indicator>;
export type MeterValueProps = ComponentPropsWithRef<typeof BaseMeter.Value>;
export declare function MeterRoot({ ref, semantic, className, ...props }: MeterRootProps): import("react").JSX.Element;
export declare function MeterLabel({ ref, className, ...props }: MeterLabelProps): import("react").JSX.Element;
export declare function MeterTrack({ ref, className, ...props }: MeterTrackProps): import("react").JSX.Element;
export declare function MeterIndicator({ ref, className, ...props }: MeterIndicatorProps): import("react").JSX.Element;
export declare function MeterValue({ ref, className, ...props }: MeterValueProps): import("react").JSX.Element;
