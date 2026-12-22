import { jsx } from 'react/jsx-runtime';
import { classes } from '../utils/class-names.js';
import styles from './keyboard-shortcut.module.css.js';

/**
 * A key combination. Put `KeyboardKey`s inside, with the separator as text, such as
 * `<KeyboardKey>Ctrl</KeyboardKey>+<KeyboardKey>C</KeyboardKey>`.
 */ function KeyboardShortcut({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("kbd", {
        ...props,
        ref: ref,
        className: classes(styles.shortcut, className)
    });
}
/** A single key, on its own or inside a `KeyboardShortcut`. */ function KeyboardKey({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("kbd", {
        ...props,
        ref: ref,
        className: classes(styles.key, className)
    });
}

export { KeyboardKey, KeyboardShortcut };
