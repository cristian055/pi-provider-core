/** Lines longer than this stay plain: tokenizing a long minified line would stall the page. */
export const maxHighlightedLineLength = 1000;
/** `load`'s result, loaded on first use and again after a failure. */
export function loadedOnce(load) {
    let loading;
    return () => {
        if (loading !== undefined)
            return loading;
        const loadingNow = Promise.resolve().then(load);
        loading = loadingNow;
        loadingNow.catch(() => {
            // Whoever asked gets the failure; the next call loads again.
            if (loading === loadingNow)
                loading = undefined;
        });
        return loadingNow;
    };
}
