import { Menu as BaseMenu } from '@base-ui/react/menu';
import type { ReactNode } from 'react';
export interface ProjectSwitcherTriggerProps<Payload = unknown> extends Omit<BaseMenu.Trigger.Props<Payload>, 'children'> {
    /** The current project name. */
    readonly children?: ReactNode;
    /** Icon after the name. Pass `null` to hide it. */
    readonly indicator?: ReactNode;
}
export declare function ProjectSwitcherTrigger<Payload = unknown>({ ref, children, indicator, className, ...props }: ProjectSwitcherTriggerProps<Payload>): import("react").JSX.Element;
