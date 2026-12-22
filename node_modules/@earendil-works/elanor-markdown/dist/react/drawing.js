import { useState, useEffectEvent, useEffect } from 'react';

const loading = {
    state: 'loading'
};
const source = {
    state: 'source'
};
/** What the engine has for this drawing at once; `undefined` also when it fails to tell. */ function peekNow(engine, peek) {
    try {
        return peek(engine);
    } catch  {
        // The effect draws instead, and reports what fails.
        return undefined;
    }
}
/**
 * What `engine` draws for `key`. What `peek` gives at once shows at once, also on mount; else the
 * source shows until `draw` answers, or the last drawing of its `group`. A failure is reported and
 * keeps the source. `peek` and `draw` must give the same drawing for the same engine and key.
 */ function useDrawing(engine, key, peek, draw, { group, ready = true } = {}) {
    const [drawn, setDrawn] = useState();
    const [shown, setShown] = useState();
    const drawNow = useEffectEvent(draw);
    let result = null;
    if (engine !== undefined) {
        result = drawn?.engine === engine && drawn.key === key ? drawn.result : peekNow(engine, peek);
    }
    const answered = result !== undefined;
    // React's way to keep what the last render showed: it renders again at once, before children.
    if (engine !== undefined && group !== undefined && result !== undefined && result !== null && (shown?.result !== result || shown.group !== group || shown.engine !== engine)) {
        setShown({
            engine,
            group,
            result
        });
    }
    useEffect(()=>{
        if (engine === undefined || answered || !ready) return undefined;
        // A drawing that resolves after the key changed must not replace the current one.
        let current = true;
        const settle = (made)=>{
            if (current) setDrawn({
                engine,
                key,
                result: made
            });
        };
        Promise.resolve().then(()=>drawNow(engine)).then(settle, (error)=>{
            reportError(error);
            settle(null);
        });
        return ()=>{
            current = false;
        };
    }, [
        engine,
        key,
        answered,
        ready
    ]);
    if (result === undefined) {
        if (shown === undefined || group === undefined) return loading;
        return shown.engine === engine && shown.group === group ? {
            state: 'drawn',
            result: shown.result
        } : loading;
    }
    return result === null ? source : {
        state: 'drawn',
        result
    };
}

export { useDrawing };
