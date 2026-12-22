import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup as BaseToggleGroup } from '@base-ui/react/toggle-group';
export type SegmentedControlDensity = 'compact' | 'default';
export type SegmentedControlRootProps<Value extends string = string> = BaseToggleGroup.Props<Value> & {
    /** Only horizontal is supported. */
    readonly orientation?: 'horizontal';
    /** One item is pressed at a time. */
    readonly multiple?: false;
    /** `compact` removes the items' block padding but keeps their default target height. */
    readonly density?: SegmentedControlDensity;
};
export type SegmentedControlState = BaseToggleGroup.State;
export type SegmentedControlChangeEventDetails = BaseToggleGroup.ChangeEventDetails;
export type SegmentedControlChangeEventReason = BaseToggleGroup.ChangeEventReason;
export type SegmentedControlItemProps = Toggle.Props;
export type SegmentedControlItemState = Toggle.State;
export type SegmentedControlItemChangeEventDetails = Toggle.ChangeEventDetails;
export type SegmentedControlItemChangeEventReason = Toggle.ChangeEventReason;
export declare function SegmentedControl<Value extends string = string>({ ref, density, className, ...props }: SegmentedControlRootProps<Value>): React.JSX.Element;
export declare function SegmentedControlItem({ ref, className, type, ...props }: SegmentedControlItemProps): import("react").JSX.Element;
