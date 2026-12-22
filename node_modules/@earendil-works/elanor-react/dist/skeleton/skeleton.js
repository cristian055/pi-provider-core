import { jsx } from 'react/jsx-runtime';
import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { Children, isValidElement } from 'react';
import styles from './skeleton.module.css.js';

const placeholderProps = {
    'aria-hidden': true,
    inert: true
};
/** Covers content that is still loading with a placeholder of its size. Renders a `span` by default. */ function Skeleton({ ref, render, loading = true, children, ...props }) {
    const text = isText(children);
    return useRender({
        defaultTagName: 'span',
        render,
        ref,
        state: {
            loading,
            text
        },
        props: mergeProps({
            className: styles.skeleton,
            children: loading && text ? /*#__PURE__*/ jsx("span", {
                className: styles.fill,
                children: children
            }) : children
        }, loading ? placeholderProps : undefined, props)
    });
}
/** No elements (`Children.toArray` drops `null` and booleans): strings and numbers, in practice. Any element, even a fragment, keeps the box look. */ function isText(children) {
    const nodes = Children.toArray(children);
    return nodes.length > 0 && nodes.every((node)=>!/*#__PURE__*/ isValidElement(node));
}
/** Placeholder lines in the size of the surrounding text, each a bar as tall as its capitals. Renders a `span` by default. */ function SkeletonText({ ref, render, lines = 1, ...props }) {
    return useRender({
        defaultTagName: 'span',
        render,
        ref,
        props: mergeProps({
            ...placeholderProps,
            className: styles.text,
            children: Array.from({
                length: lines
            }, (_, line)=>/*#__PURE__*/ jsx("span", {
                    className: styles.line,
                    children: /*#__PURE__*/ jsx("span", {
                        className: styles.bar
                    })
                }, line))
        }, props)
    });
}

export { Skeleton, SkeletonText };
