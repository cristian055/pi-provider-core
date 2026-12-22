export type StatefulClassName<State> = string | ((state: State) => string | undefined);
export declare function classes(...values: ReadonlyArray<string | false | null | undefined>): string;
export declare function mergeClassName<State>(componentClassName: string | undefined, className: StatefulClassName<State> | undefined): StatefulClassName<State> | undefined;
/** `className` for `state`, as Base UI resolves a stateful class name. */
export declare function resolveClassName<State>(className: StatefulClassName<State> | undefined, state: State): string | undefined;
