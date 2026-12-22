import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { classes } from '../utils/class-names.js';
import styles from './container.module.css.js';

function Container({ ref, width = 'capped', render, ...props }) {
    return useRender({
        defaultTagName: 'div',
        render,
        ref,
        props: mergeProps({
            className: classes(styles.root, width === 'full' && styles.full)
        }, props)
    });
}

export { Container };
