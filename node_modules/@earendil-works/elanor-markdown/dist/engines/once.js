export function loadedOnce(load) {
    let value;
    let loading;
    const get = () => {
        if (value !== undefined)
            return Promise.resolve(value);
        if (loading !== undefined)
            return loading;
        // Also a `load` that throws at once gives a rejected promise.
        const loadingNow = Promise.resolve().then(load);
        loading = loadingNow;
        loadingNow.then((loadedNow) => {
            value = loadedNow;
        }, () => {
            // Whoever asked gets the failure; the next call loads again.
            loading = undefined;
        });
        return loadingNow;
    };
    return { get, now: () => value };
}
