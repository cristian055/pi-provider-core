import { jsx } from 'react/jsx-runtime';
import { classes } from '../utils/class-names.js';
import styles from './image.module.css.js';

/**
 * A centered image that scales down to fit its container and keeps its aspect ratio. It decodes
 * off the main thread unless `decoding` says otherwise.
 */ function Image({ ref, alt, className, decoding = 'async', ...props }) {
    return /*#__PURE__*/ jsx("img", {
        ...props,
        ref: ref,
        alt: alt,
        decoding: decoding,
        className: classes(styles.root, className)
    });
}

export { Image };
