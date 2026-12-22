/** State that parts read through selectors, so each renders only when its own slice changes. */
export interface Store<State> {
    readonly get: () => State;
    /** Notifies subscribers unless `isEqual` finds the state unchanged. */
    readonly set: (state: State) => void;
    readonly subscribe: (listener: () => void) => () => void;
}
export declare function createStore<State>(initial: State, isEqual?: (a: State, b: State) => boolean): Store<State>;
/**
 * What `selector` picks from the store's state. It must return a primitive or a cached value: a
 * new object per call makes `useSyncExternalStore` warn that `getSnapshot` should be cached, and
 * can loop.
 */
export declare function useStoreSelector<State, Selected>(store: Store<State>, selector: (state: State) => Selected): Selected;
