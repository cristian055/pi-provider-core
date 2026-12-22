const handleBrand = Symbol('TextRevealHandle');
/** What a handle keeps between the Roots that show its text. Not on the public handle type. */ class RevealState {
    #listeners;
    constructor(revealed){
        this[handleBrand] = true;
        /** Where the reveal is, in characters of the text; `undefined` before it started. */ this.point = undefined;
        this.#listeners = new Set();
        this.subscribe = (listener)=>{
            this.#listeners.add(listener);
            return ()=>this.#listeners.delete(listener);
        };
        this.done = revealed;
        this.revealingAtFirst = !revealed;
    }
    get revealing() {
        return !this.done;
    }
    /** The reveal ended: the text shows whole, now and in every Root mounted again. */ finish() {
        if (this.done) return;
        this.done = true;
        for (const listener of this.#listeners)listener();
    }
}
/**
 * A handle for one text's reveal (see `TextRevealHandle`). Make one for text that arrives while a
 * person watches, and one with `revealed: true` for text that was there before.
 */ function createHandle({ revealed = false } = {}) {
    return new RevealState(revealed);
}
function stateOf(handle) {
    if (handle instanceof RevealState) return handle;
    throw new Error('Pass TextReveal a handle from TextReveal.createHandle().');
}

export { RevealState, createHandle, stateOf };
