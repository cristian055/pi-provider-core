export type EditGroup = 'insert' | 'delete' | 'recall';
export declare class History<State> {
    #private;
    constructor(initial: State);
    current(): State;
    record(state: State, group?: EditGroup): void;
    seal(): void;
    /** The state of the step before the current one. */
    previous(): State | undefined;
    /** Removes the current step, with nothing to redo, so the one before is current. */
    drop(): void;
    undo(): State | undefined;
    redo(): State | undefined;
}
