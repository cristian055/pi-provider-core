import { useSyncExternalStore } from 'react';

function createStore(initial, isEqual = Object.is) {
    let current = initial;
    const listeners = new Set();
    return {
        get: ()=>current,
        set: (state)=>{
            if (isEqual(state, current)) return;
            current = state;
            for (const listener of [
                ...listeners
            ])listener();
        },
        subscribe: (listener)=>{
            listeners.add(listener);
            return ()=>listeners.delete(listener);
        }
    };
}
/**
 * What `selector` picks from the store's state. It must return a primitive or a cached value: a
 * new object per call makes `useSyncExternalStore` warn that `getSnapshot` should be cached, and
 * can loop.
 */ function useStoreSelector(store, selector) {
    const getSnapshot = ()=>selector(store.get());
    return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}

export { createStore, useStoreSelector };
