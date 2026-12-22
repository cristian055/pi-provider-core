import { jsx } from 'react/jsx-runtime';
import { OTPField } from '@base-ui/react/otp-field';
import { mergeClassName } from '../utils/class-names.js';
import styles from './otp-field.module.css.js';

/** Groups the slots and owns the value. Render one `Input` per character of `length`. */ function OTPFieldRoot({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(OTPField.Root, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.root, className)
    });
}
/** One character slot. Label every slot after the first, for example "Character 2 of 6". */ function OTPFieldInput({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(OTPField.Input, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.input, className)
    });
}
/** Splits the slots into groups, such as 123–456. */ function OTPFieldSeparator({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx(OTPField.Separator, {
        ...props,
        ref: ref,
        className: mergeClassName(styles.separator, className)
    });
}

export { OTPFieldInput, OTPFieldRoot, OTPFieldSeparator };
