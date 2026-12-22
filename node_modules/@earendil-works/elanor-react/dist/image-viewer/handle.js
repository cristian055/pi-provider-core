/** A picture the viewer shows. Add fields of your own, such as an `id`. */ const states = new WeakMap();
// `never`: every handle is assignable to it, since `open` only takes pictures as input.
function stateOf(handle) {
    const state = states.get(handle);
    if (!state) throw new Error('Pass ImageViewer a handle from ImageViewer.createHandle().');
    return state;
}
/** The cleanup unwires only this Root, not one that connected after it. */ function connect(handle, root) {
    const state = stateOf(handle);
    state.root = root;
    return ()=>{
        if (state.root === root) state.root = undefined;
    };
}
/**
 * A handle for one `ImageViewer.Root` and any number of Triggers, such as one per conversation.
 * Triggers subscribe to nothing, so opening re-renders only the viewer.
 */ function createHandle() {
    const state = {
        thumbnails: new WeakMap(),
        root: undefined
    };
    const handle = {
        open: (payload, origin = null)=>state.root?.open(payload, origin, 'imperative-action', undefined),
        close: ()=>state.root?.close(),
        get isOpen () {
            return state.root?.isOpen ?? false;
        }
    };
    states.set(handle, state);
    return handle;
}

export { connect, createHandle, stateOf };
