import { useRender } from '@base-ui/react/use-render';
import { type ReactNode } from 'react';
interface MessageStatusOwnProps extends Omit<useRender.ComponentProps<'span'>, 'children'> {
}
interface MessageStatusHintProps extends MessageStatusOwnProps {
    /** What the status means, also the button's name. */
    readonly label: string;
    /** The icon, such as `Message.PendingIcon`. */
    readonly children: ReactNode;
}
interface MessageStatusRoomProps extends MessageStatusOwnProps {
    readonly label?: undefined;
    readonly children?: undefined;
}
/** `label` and an icon together, or neither: the empty room. */
export type MessageStatusProps = MessageStatusHintProps | MessageStatusRoomProps;
/**
 * A 12px slot before the time, a `span`. With `label` and an icon it holds a button named by the
 * label, showing it as a hint on hover, focus and tap (a Popover, since a Tooltip ignores touch).
 * Without, it is empty and keeps the room, hidden from assistive technology.
 */
export declare function MessageStatus(props: MessageStatusProps): import("react").JSX.Element;
export {};
