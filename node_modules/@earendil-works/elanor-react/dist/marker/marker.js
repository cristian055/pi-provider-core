import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { useRef, useEffect } from 'react';
import { announce, announcedWords } from '../announce/announce.js';
import { useHydrating } from '../utils/use-hydrating.js';
import styles from './marker.module.css.js';

function labelWords(root) {
    return announcedWords(root.querySelector(`.${styles.label}`)?.textContent ?? '');
}
/**
 * A point where something happened to the conversation, not in it, such as "Context compacted".
 * Holds a `Marker.Label` and, while `active`, an optional `Marker.Action`. Renders a `div` without
 * a role, with `data-placement` and `data-active`. Screen readers read its words as text.
 *
 * Marker announces the Label's words politely, without a trailing "…": when it mounts active, and
 * when `active` changes. It says nothing when it mounts inactive or while the page hydrates, when
 * only its words change, or when it unmounts. Keep one element, with the same `key`, from
 * "Compacting context…" to "Context compacted", or the end isn't announced. Don't put markers in a
 * live region, such as a `role="log"`: they would be read twice.
 */ function MarkerRoot({ ref = null, render, placement = 'center', active = false, ...props }) {
    const root = useRef(null);
    const hydrating = useHydrating();
    const wasActive = useRef(undefined);
    useEffect(()=>{
        const previous = wasActive.current;
        wasActive.current = active;
        // Announce only a marker that mounts active after hydration, or a change of `active`.
        const news = previous === undefined ? active && !hydrating : active !== previous;
        if (news && root.current) announce(labelWords(root.current), root.current, 'polite');
    }, [
        active,
        hydrating
    ]);
    return useRender({
        defaultTagName: 'div',
        render,
        ref: [
            ref,
            root
        ],
        state: {
            placement,
            active
        },
        props: mergeProps({
            className: styles.root
        }, props)
    });
}
/**
 * The words, with an icon before them, on one line that ends in an ellipsis when it's too long.
 * Breathes while the Root is `active`. Name another conversation with a
 * [Link](/components/link/) with `variant="inherit"`: only the link is cut short. Wrap other names,
 * such as a model's, in `bdi`. Renders a `span`.
 */ function MarkerLabel({ ref, render, ...props }) {
    return useRender({
        defaultTagName: 'span',
        render,
        ref,
        props: mergeProps({
            className: styles.label
        }, props)
    });
}
/**
 * Something to do about what is still going on, such as "Cancel", after the Label and a dot. Never
 * breathes or shrinks. Name what it does with `aria-label`, such as "Cancel compaction". When it
 * removes the marker, move focus yourself, such as to your composer: Marker can't, as it's gone.
 * Renders a `button` with `type="button"`; with `render`, set `type="button"` on a `button` of
 * yours.
 */ function MarkerAction({ ref, render, ...props }) {
    return useRender({
        defaultTagName: 'button',
        render,
        ref,
        props: mergeProps({
            // Only on the default element: even `type: undefined` overrides a `render` element's.
            ...render === undefined && {
                type: 'button'
            },
            className: styles.action
        }, props)
    });
}

export { MarkerAction, MarkerLabel, MarkerRoot };
