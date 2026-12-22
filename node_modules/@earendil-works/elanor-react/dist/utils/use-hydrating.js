import { useSyncExternalStore } from 'react';

function subscribeToNothing() {
    return ()=>{};
}
/**
 * `true` on the server and while React hydrates the component's server HTML, after which it
 * renders again with `false`. `false` in every other client render, such as a component that
 * mounts after hydration or under `createRoot`.
 */ function useHydrating() {
    return useSyncExternalStore(subscribeToNothing, ()=>false, ()=>true);
}

export { useHydrating };
