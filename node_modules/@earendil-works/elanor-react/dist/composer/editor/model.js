// Derived from TokenInput in vercel-labs/ui (https://github.com/vercel-labs/ui), Copyright 2026
// Vercel, Inc., licensed under the Apache License, Version 2.0, and modified. See
// THIRD-PARTY-NOTICES in this package.
//
// A value as plain data: strings and atomic chips, with offsets where a chip counts as one, and
// edits by range.
/**
 * Extend the type with your own fields. `id` is unique within a value: a chip repeating an
 * earlier chip's id gets a new one (`${id}-2`, `-3`, …), and so does a pasted or dropped copy of a
 * chip that's still in the text, so the original keeps its id. To reference the same file twice,
 * give each chip its own id; two chips can carry the same path.
 */ /** Stands for a chip in `offsetText`, so string indices match value offsets. */ const CHIP_CHARACTER = '\uFFFC';
/** Whether a segment of a value is a chip rather than text. */ const isChip = (segment)=>segment !== undefined && typeof segment !== 'string';
const caretAt = (offset)=>({
        start: offset,
        end: offset
    });
const copyWithId = (chip, id)=>({
        ...chip,
        id
    });
/**
 * The first of `${id}-2`, `-3`, … that isn't taken. Deterministic, so the same value always gets
 * the same ids.
 */ function nextId(id, taken) {
    let count = 2;
    while(taken.has(`${id}-${count}`))count += 1;
    return `${id}-${count}`;
}
/** Merges adjacent strings, drops empty ones and renames repeated ids; chips keep identity. */ function normalize(segments, rename = copyWithId) {
    const taken = new Set(segments.filter(isChip).map((chip)=>chip.id));
    const seen = new Set();
    const result = [];
    for (const segment of segments){
        if (isChip(segment)) {
            let chip = segment;
            if (seen.has(chip.id)) {
                const id = nextId(chip.id, taken);
                taken.add(id);
                chip = rename(chip, id);
            }
            seen.add(chip.id);
            result.push(chip);
            continue;
        }
        if (!segment) continue;
        const last = result.at(-1);
        if (last !== undefined && !isChip(last)) result[result.length - 1] = last + segment;
        else result.push(segment);
    }
    return result;
}
const lengthOf = (segment)=>isChip(segment) ? 1 : segment.length;
const valueLength = (value)=>value.reduce((total, segment)=>total + lengthOf(segment), 0);
const offsetText = (value)=>value.map((segment)=>isChip(segment) ? CHIP_CHARACTER : segment).join('');
function sliceValue(value, start, end = Number.POSITIVE_INFINITY) {
    const result = [];
    let at = 0;
    for (const segment of value){
        const length = lengthOf(segment);
        const from = Math.max(start - at, 0);
        const to = Math.min(end - at, length);
        if (from < to) result.push(isChip(segment) ? segment : segment.slice(from, to));
        at += length;
        if (at >= end) break;
    }
    return result;
}
const replaceRange = (value, range, content)=>normalize([
        ...sliceValue(value, 0, range.start),
        ...content,
        ...sliceValue(value, range.end)
    ]);
function chipAt(value, offset) {
    const [segment] = sliceValue(value, offset, offset + 1);
    return isChip(segment) ? segment : undefined;
}
function offsetOfChip(value, id) {
    let at = 0;
    for (const segment of value){
        if (isChip(segment) && segment.id === id) return at;
        at += lengthOf(segment);
    }
    return undefined;
}
const chipsOf = (value)=>value.filter(isChip);
/**
 * `content` to put into `value`, with new ids for its chips that `value` already has: a copy
 * placed before its original must not take the original's id.
 */ function withNewIds(content, value) {
    const inValue = new Set(chipsOf(value).map((chip)=>chip.id));
    const taken = new Set([
        ...inValue,
        ...content.filter(isChip).map((chip)=>chip.id)
    ]);
    return content.map((segment)=>{
        if (!isChip(segment) || !inValue.has(segment.id)) return segment;
        const id = nextId(segment.id, taken);
        taken.add(id);
        return copyWithId(segment, id);
    });
}
function removedChips(before, after) {
    const kept = new Set(chipsOf(after).map((chip)=>chip.id));
    return chipsOf(before).filter((chip)=>!kept.has(chip.id));
}
/** Compares chips by identity: to change a chip, replace the object. */ const sameValue = (a, b)=>a.length === b.length && a.every((segment, index)=>segment === b[index]);
/** Compares chips by id, so a value and one with copies of its chips are the same text. */ const sameContent = (a, b)=>a.length === b.length && a.every((segment, index)=>{
        const other = b[index];
        return isChip(segment) ? isChip(other) && other.id === segment.id : segment === other;
    });
/** The value as text, with each chip written as `chipToText` gives it. */ const valueToText = (value, chipToText)=>value.map((segment)=>isChip(segment) ? chipToText(segment) : segment).join('');

export { CHIP_CHARACTER, caretAt, chipAt, chipsOf, isChip, normalize, offsetOfChip, offsetText, removedChips, replaceRange, sameContent, sameValue, sliceValue, valueLength, valueToText, withNewIds };
