import type { HTMLAttributes, Ref } from 'react';
export interface KeyboardShortcutProps extends HTMLAttributes<HTMLElement> {
    readonly ref?: Ref<HTMLElement> | undefined;
}
/**
 * A key combination. Put `KeyboardKey`s inside, with the separator as text, such as
 * `<KeyboardKey>Ctrl</KeyboardKey>+<KeyboardKey>C</KeyboardKey>`.
 */
export declare function KeyboardShortcut({ ref, className, ...props }: KeyboardShortcutProps): import("react").JSX.Element;
export interface KeyboardKeyProps extends HTMLAttributes<HTMLElement> {
    readonly ref?: Ref<HTMLElement> | undefined;
}
/** A single key, on its own or inside a `KeyboardShortcut`. */
export declare function KeyboardKey({ ref, className, ...props }: KeyboardKeyProps): import("react").JSX.Element;
