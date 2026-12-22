import { useRef, useLayoutEffect, useCallback } from 'react';

/** One ref callback that sets all refs, such as a part's own ref and the one passed to it. */ function useMergedRef(a, b, c) {
    return useCallback((element)=>{
        const cleanups = [
            setRef(a, element),
            setRef(b, element),
            setRef(c, element)
        ];
        return ()=>{
            for (const cleanup of cleanups)cleanup();
        };
    }, [
        a,
        b,
        c
    ]);
}
/**
 * A ref callback that keeps its identity while `ref` changes, as an inline callback does on every
 * render, so the refs merged with it stay attached. A new `ref` gets the element after the commit.
 */ function useStableRef(ref) {
    const latest = useRef(ref);
    const attached = useRef(undefined);
    useLayoutEffect(()=>{
        latest.current = ref;
        const current = attached.current;
        if (!current || current.ref === ref) return;
        current.detach();
        attached.current = {
            element: current.element,
            ref,
            detach: setRef(ref, current.element)
        };
    }, [
        ref
    ]);
    return useCallback((element)=>{
        attached.current = {
            element,
            ref: latest.current,
            detach: setRef(latest.current, element)
        };
        return ()=>{
            attached.current?.detach();
            attached.current = undefined;
        };
    }, []);
}
/** Sets a ref and returns how to unset it, following React 19's ref cleanup functions. */ function setRef(ref, element) {
    // React's `Ref` union is only told apart at runtime, and Base UI has no public ref merger.
    if (typeof ref === 'function') {
        const cleanup = ref(element);
        return cleanup ?? (()=>ref(null));
    }
    if (ref) ref.current = element;
    return ()=>{
        if (ref) ref.current = null;
    };
}

export { useMergedRef, useStableRef };
