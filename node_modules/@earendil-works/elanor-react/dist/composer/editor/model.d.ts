/**
 * Extend the type with your own fields. `id` is unique within a value: a chip repeating an
 * earlier chip's id gets a new one (`${id}-2`, `-3`, …), and so does a pasted or dropped copy of a
 * chip that's still in the text, so the original keeps its id. To reference the same file twice,
 * give each chip its own id; two chips can carry the same path.
 */
export type ComposerChip = {
    readonly id: string;
    readonly label: string;
};
export type ComposerSegment<T extends ComposerChip = ComposerChip> = string | T;
/** Normalized: no adjacent or empty strings. */
export type ComposerValue<T extends ComposerChip = ComposerChip> = readonly ComposerSegment<T>[];
export type ComposerTextRange = {
    readonly start: number;
    readonly end: number;
};
/** Stands for a chip in `offsetText`, so string indices match value offsets. */
export declare const CHIP_CHARACTER = "\uFFFC";
/** Whether a segment of a value is a chip rather than text. */
export declare const isChip: <T extends ComposerChip>(segment: ComposerSegment<T> | undefined) => segment is T;
export declare const caretAt: (offset: number) => ComposerTextRange;
export type RenameChip<T extends ComposerChip> = (chip: T, id: string) => T;
/** Merges adjacent strings, drops empty ones and renames repeated ids; chips keep identity. */
export declare function normalize<T extends ComposerChip>(segments: readonly ComposerSegment<T>[], rename?: RenameChip<T>): ComposerValue<T>;
export declare const valueLength: <T extends ComposerChip>(value: ComposerValue<T>) => number;
export declare const offsetText: <T extends ComposerChip>(value: ComposerValue<T>) => string;
export declare function sliceValue<T extends ComposerChip>(value: ComposerValue<T>, start: number, end?: number): ComposerSegment<T>[];
export declare const replaceRange: <T extends ComposerChip>(value: ComposerValue<T>, range: ComposerTextRange, content: readonly ComposerSegment<T>[]) => ComposerValue<T>;
export declare function chipAt<T extends ComposerChip>(value: ComposerValue<T>, offset: number): T | undefined;
export declare function offsetOfChip<T extends ComposerChip>(value: ComposerValue<T>, id: string): number | undefined;
export declare const chipsOf: <T extends ComposerChip>(value: ComposerValue<T>) => T[];
/**
 * `content` to put into `value`, with new ids for its chips that `value` already has: a copy
 * placed before its original must not take the original's id.
 */
export declare function withNewIds<T extends ComposerChip>(content: readonly ComposerSegment<T>[], value: ComposerValue<T>): ComposerSegment<T>[];
export declare function removedChips<T extends ComposerChip>(before: ComposerValue<T>, after: ComposerValue<T>): T[];
/** Compares chips by identity: to change a chip, replace the object. */
export declare const sameValue: <T extends ComposerChip>(a: ComposerValue<T>, b: ComposerValue<T>) => boolean;
/** Compares chips by id, so a value and one with copies of its chips are the same text. */
export declare const sameContent: <T extends ComposerChip>(a: ComposerValue<T>, b: ComposerValue<T>) => boolean;
/** The value as text, with each chip written as `chipToText` gives it. */
export declare const valueToText: <T extends ComposerChip>(value: ComposerValue<T>, chipToText: (chip: T) => string) => string;
