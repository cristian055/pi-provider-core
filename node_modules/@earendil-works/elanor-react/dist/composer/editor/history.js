// Derived from TokenInput in vercel-labs/ui (https://github.com/vercel-labs/ui), Copyright 2026
// Vercel, Inc., licensed under the Apache License, Version 2.0, and modified. See
// THIRD-PARTY-NOTICES in this package.
//
// A run of typing or of deleting is one undo step until a pause, a `seal()` or an edit of another
// group. A run of recalled messages is one step however long it takes. Ungrouped edits are steps
// of their own. The editor decides what seals a step: see "Undo steps" on `Editor`'s `#commit`.
const LIMIT = 100;
/** Milliseconds. */ const GROUP_PAUSE = 500;
class History {
    #entries;
    #index;
    #current;
    #open;
    constructor(initial){
        this.#index = 0;
        this.#entries = [
            initial
        ];
        this.#current = initial;
    }
    current() {
        return this.#current;
    }
    record(state, group) {
        const at = Date.now();
        this.#entries = this.#entries.slice(0, this.#index + 1);
        const open = this.#open;
        if (group && open?.group === group && (group === 'recall' || at - open.at < GROUP_PAUSE)) {
            this.#entries[this.#index] = state;
        } else {
            this.#entries.push(state);
            if (this.#entries.length > LIMIT + 1) this.#entries.shift();
            this.#index = this.#entries.length - 1;
        }
        this.#current = state;
        this.#open = group ? {
            group,
            at
        } : undefined;
    }
    seal() {
        this.#open = undefined;
    }
    /** The state of the step before the current one. */ previous() {
        return this.#entries[this.#index - 1];
    }
    /** Removes the current step, with nothing to redo, so the one before is current. */ drop() {
        const state = this.previous();
        if (state === undefined) return;
        this.#entries = this.#entries.slice(0, this.#index);
        this.#index -= 1;
        this.#current = state;
        this.#open = undefined;
    }
    undo() {
        return this.#move(-1);
    }
    redo() {
        return this.#move(1);
    }
    #move(by) {
        this.#open = undefined;
        const state = this.#entries[this.#index + by];
        if (state === undefined) return undefined;
        this.#index += by;
        this.#current = state;
        return state;
    }
}

export { History };
