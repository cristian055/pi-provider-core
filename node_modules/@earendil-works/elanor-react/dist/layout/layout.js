import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import styles from './layout.module.css.js';

/** The page frame. The document scrolls, not Root. */ function LayoutRoot({ ref, render, ...props }) {
    return useRender({
        defaultTagName: 'div',
        render,
        ref,
        props: mergeProps({
            className: styles.root
        }, props)
    });
}
/** Optional top region. Not sticky by default. */ function LayoutHeader({ ref, render, ...props }) {
    return useRender({
        defaultTagName: 'header',
        render,
        ref,
        props: mergeProps({
            className: styles.header
        }, props)
    });
}
/** Holds up to two asides and the main content; a row from the medium breakpoint. */ function LayoutBody({ ref, render, ...props }) {
    return useRender({
        defaultTagName: 'div',
        render,
        ref,
        props: mergeProps({
            className: styles.body
        }, props)
    });
}
/** Side region, sticky and scrollable from the medium breakpoint. Name it with `aria-label`. */ function LayoutAside({ ref, render, ...props }) {
    return useRender({
        defaultTagName: 'aside',
        render,
        ref,
        props: mergeProps({
            className: styles.aside
        }, props)
    });
}
/** The main landmark. Fills the remaining width, without a cap. */ function LayoutMain({ ref, render, ...props }) {
    return useRender({
        defaultTagName: 'main',
        render,
        ref,
        props: mergeProps({
            className: styles.main
        }, props)
    });
}
/** Optional bottom region. */ function LayoutFooter({ ref, render, ...props }) {
    return useRender({
        defaultTagName: 'footer',
        render,
        ref,
        props: mergeProps({
            className: styles.footer
        }, props)
    });
}

export { LayoutAside, LayoutBody, LayoutFooter, LayoutHeader, LayoutMain, LayoutRoot };
