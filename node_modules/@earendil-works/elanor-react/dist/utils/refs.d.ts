import { type Ref, type RefCallback } from 'react';
/** One ref callback that sets all refs, such as a part's own ref and the one passed to it. */
export declare function useMergedRef<T>(a: Ref<T> | undefined, b: Ref<T> | undefined, c?: Ref<T> | undefined): RefCallback<T>;
/**
 * A ref callback that keeps its identity while `ref` changes, as an inline callback does on every
 * render, so the refs merged with it stay attached. A new `ref` gets the element after the commit.
 */
export declare function useStableRef<T>(ref: Ref<T> | undefined): RefCallback<T>;
