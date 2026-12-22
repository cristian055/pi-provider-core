/** Results by key, as many as `options` say, else `defaultSize`. */
export function kept(options, defaultSize) {
    const size = options?.size ?? defaultSize;
    if (!Number.isInteger(size) || size < 0) {
        throw new RangeError(`An engine keeps a whole number of results, not ${size}.`);
    }
    const made = new Map();
    const coming = new Map();
    const keep = (key, result) => {
        made.delete(key);
        made.set(key, result);
        for (const oldest of made.keys()) {
            if (made.size <= size)
                break;
            made.delete(oldest);
        }
    };
    // A part peeks as it renders, also in a render React repeats or discards: a peek only moves a
    // result it has to the most recent, never adds or drops one, and nothing renders by the order.
    const peek = (key) => {
        const result = made.get(key);
        // Using a result makes it the most recent.
        if (result !== undefined)
            keep(key, result);
        return result;
    };
    const get = (key, make) => {
        const result = peek(key);
        if (result !== undefined)
            return Promise.resolve(result);
        const already = coming.get(key);
        if (already !== undefined)
            return already;
        // Also a `make` that throws at once gives a rejected promise.
        const making = Promise.resolve().then(make);
        coming.set(key, making);
        making.then((madeNow) => {
            coming.delete(key);
            keep(key, madeNow);
        }, () => {
            // A failure isn't kept: whoever asked gets it, and the next request tries again.
            coming.delete(key);
        });
        return making;
    };
    return { peek, get };
}
