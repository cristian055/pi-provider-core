import { jsx } from 'react/jsx-runtime';
import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { classes } from '../utils/class-names.js';
import styles from './list.module.css.js';

/** A bulleted list of items. Renders `ul` by default; use `render={<ol />}` for a numbered list. */ function ListRoot({ ref, render, ...props }) {
    return useRender({
        defaultTagName: 'ul',
        render,
        ref,
        props: mergeProps({
            className: styles.root
        }, props)
    });
}
/** One item of a list. Nest a `List.Root` inside for a sublist. */ function ListItem({ ref, className, ...props }) {
    return /*#__PURE__*/ jsx("li", {
        ...props,
        ref: ref,
        className: classes(styles.item, className)
    });
}

export { ListItem, ListRoot };
