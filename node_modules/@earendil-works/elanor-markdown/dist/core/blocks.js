import { defines, links, TextDefinitions, } from './definitions.js';
import { delimiterRow } from './delimiter-row.js';
import { flow, ParsedBlocks, topLevel } from './flow.js';
import { holdsBlocks, htmlRules, isBlockTag } from './html.js';
import { known, lexBlocks, lexInline, normalizeLineBreaks } from './lexer.js';
import { maxTableCells } from './limits.js';
import { lexedWith, parseIn, readable } from './parse.js';
/**
 * A complete run of a long list's items or a long table's rows, or of an element's blocks: its
 * source, after `head` (a table's header and delimiter row, for its parts after the first), and the
 * task items before it. It keeps its nodes once parsed, so each later version of its block parses
 * it once.
 */
export class MarkdownBlockPart extends ParsedBlocks {
    source;
    taskOffset;
    head;
    /** Where it reads: so many tags deep, and in a `<pre>` or not, as in its element. */
    context;
    #parsed = new Map();
    constructor(source, taskOffset, head, context) {
        super();
        this.source = source;
        this.taskOffset = taskOffset;
        this.head = head;
        this.context = context;
    }
    /**
     * The part's nodes, parsed once for each `breaks`, and again for another `urlTransform`,
     * `allowedTags` or `definitions`, its block's.
     */
    nodes(breaks, urlTransform, allowedTags, definitions) {
        const parsed = this.#parsed.get(breaks);
        if (parsed !== undefined &&
            parsed.urlTransform === urlTransform &&
            parsed.allowedTags === allowedTags &&
            parsed.definitions === definitions)
            return parsed.nodes;
        const read = { breaks, taskOffset: this.taskOffset, urlTransform, allowedTags };
        const nodes = parseIn(this.context, this.head + this.source, read, definitions);
        this.#parsed.set(breaks, { urlTransform, allowedTags, definitions, nodes });
        return nodes;
    }
}
/**
 * How long the complete items or rows of a list's or table's last part, or a run of an element's
 * blocks, grow before they become a part of their own. A shorter list or table is one part, read
 * again whole.
 */
const partLength = 1_000;
/** The task items `token` draws, in a quote or a list: see `drawnTasks`. */
function tasksIn(token, rules) {
    const block = known(token);
    if (block.type === 'blockquote')
        return drawnTasks(block.tokens, rules);
    if (block.type !== 'list')
        return 0;
    return block.items.reduce((tasks, item) => tasks + (item.task ? 1 : 0) + drawnTasks(item.tokens, rules), 0);
}
/**
 * The task items a list of blocks draws, as `parse` numbers them: none in a block that raw HTML
 * left open before it holds, a comment or a `<script>`, where flow.ts places it.
 */
function drawnTasks(tokens, rules) {
    const tasks = tokens.map((token) => tasksIn(token, rules));
    const places = tasks.some((count) => count > 0) && holdsBlocks(rules) ? flow(tokens, rules, 0).places : [];
    return tasks.reduce((drawn, count, index) => (places[index]?.kind === 'raw' ? drawn : drawn + count), 0);
}
/**
 * A link reference definition (`[d]: https://…`): `MarkdownBlocks` reads the text's as it lexes
 * its blocks, never a complete part again.
 */
function hasDefinition(tokens) {
    return tokens.map(known).some((token) => {
        if (token.type === 'def')
            return true;
        if (token.type === 'blockquote')
            return hasDefinition(token.tokens);
        if (token.type === 'list')
            return token.items.some((item) => hasDefinition(item.tokens));
        return false;
    });
}
/** Whether `text` may hold a link reference definition: its label ends in `]:`. */
const mayDefine = (text) => text.includes(']:');
/** The link reference definitions marked keeps in `text`, in the order of the text. */
function keptIn(text) {
    const kept = [];
    lexBlocks(text, (defined) => kept.push(defined));
    return kept;
}
/**
 * `text`'s top-level blocks as marked's block pass cuts it, each with the blank lines after it (and
 * before it, at the start), so their sources add up to `text`; or `null` should marked's tokens ever
 * not add up to what it read. Each has the task items it draws where it stands alone: `grouped`
 * places it.
 */
function lexedBlocks(text, rules) {
    const blocks = [];
    const kept = [];
    const tokens = lexBlocks(text, mayDefine(text) ? (defined, token) => (kept[token] ??= []).push(defined) : undefined);
    let blankBefore = '';
    for (const [index, token] of tokens.entries()) {
        const last = blocks.at(-1);
        if (token.type !== 'space') {
            const source = blankBefore + token.raw;
            const definitions = kept[index] ?? [];
            blocks.push({
                kind: 'tokens',
                source,
                tasks: tasksIn(token, rules),
                definitions,
                tokens: [token],
            });
            blankBefore = '';
        }
        else if (last === undefined)
            blankBefore += token.raw;
        else
            last.source += token.raw;
    }
    if (blankBefore !== '')
        blocks.push({ kind: 'tokens', source: blankBefore, tasks: 0, definitions: [], tokens: [] });
    // marked trims a list's end and gives a space after it back as a line break (`- a ` as `- a\n`):
    // the last block ends as the text does.
    const sources = blocks.map((block) => block.source).join('');
    const last = blocks.at(-1);
    if (last !== undefined && sources !== text && sources.trimEnd() === text.trimEnd())
        last.source = text.slice(sources.length - last.source.length);
    return blocks.map((block) => block.source).join('') === text ? blocks : null;
}
/** How many body rows a table with this delimiter row has at most: lexer.ts's table rule. */
const maxRows = (delimiter) => Math.floor(maxTableCells / (delimiter.match(/-+/g)?.length ?? 1)) - 1;
/**
 * Where a list's or table's token cuts into parts: its kind, its head (a table's header and
 * delimiter row), how far its complete items or rows reach in its source, and what they hold.
 * `undefined` for another block, and for a list or table whose parts wouldn't parse as the whole
 * does: one with a link reference definition, or a table at its limit of rows.
 */
function partable(token, source, rules, rowsBefore = 0) {
    const block = token === undefined ? undefined : known(token);
    // Its raw text as the source has it: marked may end it in a line break for a space.
    const raw = block?.raw.trimEnd();
    if (block === undefined || raw === undefined || !source.startsWith(raw))
        return undefined;
    if (block.type === 'list' && !hasDefinition(block.items.flatMap((item) => item.tokens))) {
        const complete = block.items.slice(0, -1);
        return {
            kind: 'list',
            ordered: block.ordered,
            head: '',
            end: complete.reduce((end, item) => end + item.raw.length, 0),
            tasks: tasksIn({ ...block, items: complete }, rules),
            rows: 0,
        };
    }
    if (block.type === 'table') {
        const [header = '', delimiter = '', ...body] = raw.split('\n');
        const head = `${header}\n${delimiter}\n`;
        if (!delimiterRow.test(delimiter) || rowsBefore + body.length >= maxRows(delimiter))
            return;
        const complete = body.slice(0, -1);
        return {
            kind: 'table',
            ordered: false,
            head,
            end: complete.reduce((end, row) => end + row.length + 1, head.length),
            tasks: 0,
            rows: complete.length,
        };
    }
    return undefined;
}
const onlyToken = (block) => block.kind === 'tokens' && block.tokens.length === 1 ? block.tokens[0] : undefined;
const tokensOf = (block) => (block.kind === 'tokens' ? block.tokens : []);
/**
 * The blocks of the text after `parted`'s complete parts, `parted`'s block first: read from its last
 * part on, after its head. `null` when that part no longer starts a list or table of its kind, which
 * the whole text then shows.
 */
function partedRest(text, parted, rules) {
    const from = parted.start + parted.length;
    const head = parted.complete.length === 0 ? '' : parted.head;
    const rest = lexedBlocks(head + text.slice(from), rules);
    const first = rest?.[0];
    const cut = partable(first === undefined ? undefined : onlyToken(first), first?.source ?? '', rules, parted.rows);
    if (rest === null || first === undefined || cut === undefined)
        return null;
    if (cut.kind !== parted.kind || cut.ordered !== parted.ordered || cut.head !== parted.head)
        return null;
    const block = {
        kind: 'tokens',
        source: text.slice(parted.start, from) + first.source.slice(head.length),
        tasks: parted.tasks + first.tasks,
        definitions: first.definitions,
        tokens: tokensOf(first),
    };
    return {
        blocks: [block, ...rest.slice(1)],
        resumed: { block, from: parted, read: first.source, cut },
    };
}
/**
 * The open block at `start` read in parts, in `context`: `resumed`'s, or a list's or table's met
 * for the first time. The complete items or rows of its last part become a part of their own once
 * they reach `partLength`.
 */
function cutParts(lexed, start, taskOffset, context, resumed, rules) {
    const { from, read, cut } = (resumed?.block === lexed ? resumed : undefined) ??
        firstParts(lexed, start, taskOffset, context, rules) ??
        {};
    if (from === undefined || read === undefined || cut === undefined)
        return undefined;
    // The last part's source starts after the head, once a complete part holds the head.
    const after = from.complete.length === 0 ? 0 : from.head.length;
    if (cut.end - after < partLength)
        return from;
    const source = read.slice(after, cut.end);
    const head = after === 0 ? '' : from.head;
    return {
        ...from,
        complete: [
            ...from.complete,
            new MarkdownBlockPart(source, from.taskOffset + from.tasks, head, from.context),
        ],
        length: from.length + source.length,
        tasks: from.tasks + cut.tasks,
        rows: from.rows + cut.rows,
    };
}
/** A list or table met for the first time, in one part. */
function firstParts(lexed, start, taskOffset, context, rules) {
    const cut = partable(onlyToken(lexed), lexed.source, rules);
    if (cut === undefined)
        return undefined;
    const { kind, ordered, head } = cut;
    const from = {
        start,
        taskOffset,
        kind,
        ordered,
        head,
        context,
        complete: [],
        length: 0,
        tasks: 0,
        rows: 0,
    };
    return { from, read: lexed.source, cut };
}
function listParts(parted, source, taskOffset) {
    if (parted.complete.length === 0)
        return undefined;
    return {
        head: parted.head,
        complete: parted.complete,
        last: { source: source.slice(parted.length), taskOffset: taskOffset + parted.tasks },
    };
}
const endsInBlankLine = /\n[ \t]*\n\s*$/;
/**
 * How many of `blocks`, from the first, have settled: each ends in a blank line and two blocks follow
 * it. Until then, what arrives can still make it part of a list (`1. a`, then `2. b`), a heading
 * (`Title`, then `===`) or a table. The blank line is the safe boundary: without one, marked's lazy
 * continuation lines (a quote's, a list item's) and HTML blocks, which end only at a blank line, can
 * still take in what follows. (No text tried so far fails without it: tests/blocks.test.ts.) A
 * block that `waits` for a definition doesn't settle either.
 */
function settledCount(blocks, waits) {
    let count = 0;
    while (count < blocks.length - 2) {
        const block = blocks[count];
        if (block === undefined || !endsInBlankLine.test(block.source) || waits(block))
            break;
        count++;
    }
    return count;
}
const tag = /<(\/?)([A-Za-z][\w-]*)|<[!?]/g;
/**
 * Whether `text` has a tag that changes where `rules` lay out blocks: an element's closing tag, or
 * an opening tag or a comment that holds the blocks after it.
 */
const laysOut = (text, rules) => [...text.matchAll(tag)].some(([, closing, name]) => {
    if (name === undefined)
        return true;
    const lower = name.toLowerCase();
    return closing === '/' ? isBlockTag(lower) : rules.asWritten.has(lower);
});
/**
 * Whether a link reference definition still to arrive may change where `block`'s elements end or
 * what they hold, as `rules` lay them out with `definitions`: a tag in the label of a reference
 * link (`[x][</details>]`, `[x][<textarea>]`) is the link's once the label is defined.
 */
function awaitsDefinition(block, rules, definitions, allowedTags) {
    if (!holdsBlocks(rules))
        return false;
    return tokensOf(block).some((token) => {
        const read = known(token);
        if (read.type !== 'paragraph' && read.type !== 'heading')
            return false;
        if (!laysOut(read.text, rules))
            return false;
        const lookedUp = new Set();
        lexInline(readable(read.text, { allowedTags }), links(definitions, lookedUp));
        return [...lookedUp].some((label) => laysOut(label, rules) && !defines(definitions, label));
    });
}
const isListOrTable = (block) => {
    const token = block === undefined ? undefined : onlyToken(block);
    return token?.type === 'list' || token?.type === 'table';
};
const laidOut = (block) => block.kind === 'tokens' ? block.tokens : [block.part];
/** `blocks` in groups: an element's blocks one group, laid out with the text's `definitions`. */
function grouped(blocks, rules, definitions) {
    const places = holdsBlocks(rules)
        ? flow(blocks.flatMap(laidOut), rules, 0, { links: links(definitions) }).places
        : [];
    const groups = [];
    let first = 0;
    for (const lexed of blocks) {
        const items = laidOut(lexed).length;
        const place = items === 0 ? undefined : places[first];
        const group = groups.at(-1);
        // A block that raw HTML left open holds draws no task item.
        const block = place?.kind === 'raw' ? { ...lexed, tasks: 0 } : lexed;
        const placed = { block, alone: place?.kind === 'laidOut' ? place.alone : undefined };
        if (group !== undefined && place !== undefined && (place.kind === 'raw' || place.held)) {
            group.blocks.push(placed);
            group.raw ||= place.kind === 'raw';
        }
        else
            groups.push({ blocks: [placed], raw: false });
        first += items;
    }
    return groups;
}
/**
 * Whether each part among `groups` reads where it is as where it was cut: a table around it that a
 * browser moves changes that.
 */
const partsFit = (groups) => groups.every((group) => group.blocks.every(({ block, alone }) => block.kind === 'tokens' ||
    (block.part.context.depth === alone?.depth &&
        block.part.context.preformatted === alone.preformatted)));
const joined = (blocks) => {
    const [only] = blocks;
    if (blocks.length === 1 && only !== undefined)
        return only;
    return {
        kind: 'tokens',
        source: blocks.map((block) => block.source).join(''),
        tasks: blocks.reduce((tasks, block) => tasks + block.tasks, 0),
        definitions: blocks.flatMap((block) => block.definitions),
        tokens: blocks.flatMap(tokensOf),
    };
};
/**
 * An element's blocks, `group`, read in parts: its complete blocks (as settling has them, a block
 * that `waits` for a definition not), each run of them that reads alone a part once it reaches
 * `partLength` or another block ends it. `undefined` for an element whose content shows as written,
 * and for one with a link reference definition.
 */
function cutHeld(group, taskOffset, waits) {
    if (group.raw || group.blocks.some(({ block }) => hasDefinition(tokensOf(block))))
        return undefined;
    const complete = [];
    let count = 0;
    let tasks = taskOffset;
    let run = null;
    const add = (block, end) => {
        complete.push(block);
        tasks += block.tasks;
        count = end;
    };
    const endRun = (end) => {
        if (run === null)
            return;
        const { source, tasks: runTasks } = joined(run.blocks);
        const part = new MarkdownBlockPart(source, tasks, '', run.context);
        add({ kind: 'part', source, tasks: runTasks, definitions: [], part }, end);
        run = null;
    };
    const blocks = group.blocks.map(({ block }) => block);
    const settling = group.blocks.slice(0, settledCount(blocks, waits));
    for (const [index, { block, alone }] of settling.entries()) {
        if (block.kind === 'tokens' && alone !== undefined) {
            run ??= { blocks: [], context: alone, length: 0 };
            run.blocks.push(block);
            run.length += block.source.length;
            if (run.length >= partLength)
                endRun(index + 1);
        }
        else {
            endRun(index);
            add(block, index + 1);
        }
    }
    const length = complete.reduce((sum, block) => sum + block.source.length, 0);
    return { complete, count, length };
}
const whole = {};
/**
 * An element's parts, `source` being its block's, and those of a long list or table it grows in;
 * none while it has none.
 */
function heldParts(cut, source, taskOffset, list) {
    if (list === undefined && cut.complete.every((block) => block.kind === 'tokens'))
        return whole;
    const tasks = cut.complete.reduce((sum, block) => sum + block.tasks, 0);
    return {
        held: {
            complete: cut.complete.map((block) => (block.kind === 'part' ? block.part : block.source)),
            last: { source: source.slice(cut.length), taskOffset: taskOffset + tasks, list },
        },
    };
}
/**
 * The element that holds the rest of the text, `group` and its `block` from `start` in the text,
 * after `taskOffset` task items and the open blocks `before` it: its complete blocks in parts, and
 * a long list or table it grows in, once it has a complete part. `undefined` for an element that
 * can't be read in parts.
 */
function heldInParts(group, block, before, start, taskOffset, resumed, rules, waits) {
    const cut = cutHeld(group, taskOffset, waits);
    const growing = group.blocks.at(-1);
    if (cut === undefined || growing === undefined)
        return undefined;
    const at = block.source.length - growing.block.source.length;
    const growingTasks = taskOffset + block.tasks - growing.block.tasks;
    const listed = growing.alone === undefined || !isListOrTable(growing.block)
        ? undefined
        : cutParts(growing.block, start + at, growingTasks, growing.alone, resumed, rules);
    if (listed === undefined || listed.complete.length === 0)
        return {
            parts: heldParts(cut, block.source, taskOffset, undefined),
            continuation: {
                before: [...before, ...cut.complete],
                from: start + cut.length,
                list: undefined,
            },
        };
    const list = listParts(listed, growing.block.source, growingTasks);
    const between = group.blocks.slice(cut.count, -1).map((placed) => placed.block);
    return {
        parts: heldParts(cut, block.source, taskOffset, list === undefined
            ? undefined
            : { start: at - cut.length, parts: list, context: listed.context }),
        continuation: {
            before: [...before, ...cut.complete, ...between],
            from: listed.start + listed.length,
            list: listed,
        },
    };
}
/**
 * Of the open blocks, `groups` and the blocks they make, from `start` in the text and after
 * `taskOffset` task items, the one read in parts: the last, when it's an element that holds the
 * rest of the text; else the last long list or table, read again from where it starts, or, until
 * it has a complete part, with the blocks before it when the one right before may still change.
 */
function openInParts(groups, blocks, start, taskOffset, resumed, rules, waits) {
    const before = (index) => blocks.slice(0, index);
    const at = (index) => ({
        start: start + before(index).reduce((sum, block) => sum + block.source.length, 0),
        taskOffset: taskOffset + before(index).reduce((sum, block) => sum + block.tasks, 0),
    });
    const last = groups.length - 1;
    const group = groups[last];
    const block = blocks[last];
    if (group !== undefined && block !== undefined && group.blocks.length > 1) {
        const place = at(last);
        const held = heldInParts(group, block, before(last), place.start, place.taskOffset, resumed, rules, waits);
        return held === undefined ? undefined : { index: last, ...held };
    }
    let index = last;
    while (index >= 0 && !isListOrTable(blocks[index]))
        index--;
    const list = blocks[index];
    if (list === undefined)
        return undefined;
    const place = at(index);
    const parted = cutParts(list, place.start, place.taskOffset, topLevel, resumed, rules);
    if (parted === undefined)
        return undefined;
    const parts = listParts(parted, list.source, place.taskOffset);
    // Until it has a complete part, a list read on its own would miss what the block before it may
    // still change: a definition whose title goes on in it, or a label that holds what follows.
    const previous = blocks[index - 1];
    const changing = previous !== undefined && (mayDefine(previous.source) || waits(previous));
    if (parts === undefined && changing)
        return undefined;
    return {
        index,
        parts: parts === undefined ? whole : { parts },
        continuation: { before: before(index), from: parted.start + parted.length, list: parted },
    };
}
const cutWith = new WeakMap();
/** Whether `MarkdownBlocks` cut `block` with another allowlist than `allowedTags`: never one built by hand. */
export const cutWithOther = (block, allowedTags) => cutWith.has(block) && cutWith.get(block) !== allowedTags;
/** The blocks an update gave as `growing`. */
const grown = new WeakSet();
/**
 * Whether `MarkdownBlocks` cut `block` but no update gave it as `growing`: it was cut as though
 * the text were complete. Never one built by hand.
 */
export const cutWithoutWriting = (block) => cutWith.has(block) && !grown.has(block);
/**
 * Splits a text that grows (an answer being written) into settled blocks and open ones, so each
 * block is parsed and drawn once. A block settles once it ends in a blank line and two blocks follow
 * it: until then, more text can still make it part of a list or a table. Only the open blocks are
 * read again as text arrives; an open block that didn't change is the same object as before.
 *
 * An element that `allowedTags` draws and an HTML block opens (`<details>`, a blank line, then Markdown)
 * is one block with what it holds, up to the HTML block that closes it; until then, it's open and
 * holds the rest of the text.
 *
 * The last open list or table is read in parts of about a thousand characters of complete items or
 * rows, and so are the complete blocks of an element that holds the rest of the text, but those
 * that open or close an element or a table holds: as text arrives, only its last part is read
 * again, and `parseBlock` parses each complete part once.
 *
 * The end of a text settles nothing: should the text go on after all, its open blocks are read
 * again with what follows.
 *
 * Each block is parsed alone, with the link reference definitions (`[d]: https://…`) of the whole
 * text, settled blocks and open ones, as its `definitions`: a reference link (`[docs][d]`) finds
 * its definition anywhere in the text. A block that shows otherwise once a definition it looks up
 * arrives or changes is made anew, a settled one too, with the same source and place: only it
 * parses again.
 */
export class MarkdownBlocks {
    #allowedTags;
    #rules;
    #text = '';
    #settled = [];
    /** How much of the text the settled blocks hold. */
    #settledLength = 0;
    /** The task items in the settled blocks. */
    #settledTasks = 0;
    /** The last update's open blocks, by where they start. */
    #open = new Map();
    #continuation;
    #definitions;
    constructor(options = {}) {
        this.#allowedTags = options.allowedTags;
        this.#rules = htmlRules(options.allowedTags);
        this.#definitions = this.#textDefinitions();
    }
    #textDefinitions() {
        const allowedTags = this.#allowedTags;
        return new TextDefinitions((block, definitions) => lexedWith(block.source, definitions, allowedTags));
    }
    /** Another `MarkdownBlocks` where this one is, which goes on without changing this one. */
    fork() {
        const fork = new MarkdownBlocks({ allowedTags: this.#allowedTags });
        fork.#text = this.#text;
        fork.#settled = this.#settled;
        fork.#settledLength = this.#settledLength;
        fork.#settledTasks = this.#settledTasks;
        fork.#open = this.#open;
        fork.#continuation = this.#continuation;
        fork.#definitions = this.#definitions.fork();
        return fork;
    }
    /**
     * `written`'s blocks, `written` being the last update's text and what arrived since. A text that
     * doesn't continue the last one starts over.
     */
    update(written, { writing = false } = {}) {
        const text = normalizeLineBreaks(written);
        // V8 compares equal strings many times faster than `startsWith` goes through a prefix.
        if (text.slice(0, this.#text.length) !== this.#text) {
            this.#settled = [];
            this.#settledLength = 0;
            this.#settledTasks = 0;
            this.#open = new Map();
            this.#continuation = undefined;
            this.#definitions = this.#textDefinitions();
        }
        this.#text = text;
        const endedLines = writing ? text.lastIndexOf('\n') + 1 : text.length;
        const { groups, resumed, changed } = this.#grouped(text, endedLines);
        const blocks = groups.map((group) => joined(group.blocks.map(({ block }) => block)));
        const waits = (block) => awaitsDefinition(block, this.#rules, this.#definitions.current, this.#allowedTags);
        // Only the rule settles a block, also at the end of a text: it may go on after all.
        const settling = settledCount(blocks, waits);
        const open = blocks.slice(settling);
        this.#definitions.settle(this.#readable(blocks.slice(0, settling).flatMap((block) => block.definitions)));
        this.#settle(blocks.slice(0, settling));
        const inParts = openInParts(groups.slice(settling), open, this.#settledLength, this.#settledTasks, resumed, this.#rules, waits);
        this.#continuation = inParts?.continuation;
        const made = { settled: this.#settled, open: this.#opened(open, inParts) };
        const { settled, open: opened } = changed.size === 0
            ? made
            : this.#definitions.renewed(made, changed, (block) => this.#renewed(block));
        this.#settled = settled;
        this.#open = new Map(opened.map((block) => [block.start, block]));
        const growing = writing ? opened.at(-1) : undefined;
        if (growing !== undefined)
            grown.add(growing);
        return { settled, open: opened, growing };
    }
    /**
     * The link reference definitions of `blocks`, the open blocks from where the settled ones end,
     * as far as they're on the lines that end before `endedLines`.
     */
    #written(blocks, endedLines) {
        const written = [];
        let start = this.#settledLength;
        for (const { source, definitions } of blocks) {
            const end = start + source.length;
            if (end <= endedLines)
                written.push(...definitions);
            else if (start < endedLines && definitions.length > 0)
                written.push(...keptIn(source.slice(0, endedLines - start)));
            start = end;
        }
        return this.#readable(written);
    }
    /** `definitions` as `parse` reads them with the blocks' `allowedTags`: see `readable`. */
    #readable(definitions) {
        const allowedTags = this.#allowedTags;
        if (allowedTags === undefined)
            return definitions;
        const read = (text) => readable(text, { allowedTags });
        return definitions.map(([label, { href, title }]) => [
            read(label),
            { href: read(href), title: title === null ? null : read(title) },
        ]);
    }
    #settle(blocks) {
        const settled = [...this.#settled];
        for (const { source, tasks } of blocks) {
            settled.push(this.#blockAt(source, this.#settledLength, this.#settledTasks, whole));
            this.#settledLength += source.length;
            this.#settledTasks += tasks;
        }
        this.#settled = settled;
    }
    #opened(blocks, inParts) {
        const open = [];
        let start = this.#settledLength;
        let taskOffset = this.#settledTasks;
        for (const [index, { source, tasks }] of blocks.entries()) {
            const parts = index === inParts?.index ? inParts.parts : whole;
            open.push(this.#blockAt(source, start, taskOffset, parts));
            start += source.length;
            taskOffset += tasks;
        }
        return open;
    }
    /**
     * The block at `start`: the same object as in the last update, also as it settles, if it didn't
     * change; else a new one, with the text's definitions.
     */
    #blockAt(source, start, taskOffset, parts) {
        const before = this.#open.get(start);
        if (before?.source === source && before.taskOffset === taskOffset)
            return before;
        const block = { source, start, taskOffset, ...parts, definitions: this.#definitions.current };
        cutWith.set(block, this.#allowedTags);
        return block;
    }
    /** `block` made anew with the text's definitions, with which it shows otherwise. */
    #renewed(block) {
        const renewed = { ...block, definitions: this.#definitions.current };
        cutWith.set(renewed, this.#allowedTags);
        return renewed;
    }
    /**
     * The open blocks in groups, laid out with the text's definitions: read again from after the
     * complete parts of the last update's element or long list or table, unless those no longer read
     * as they did; else all again. Reads their definitions on the lines that end before `endedLines`
     * into the text's, and gives the labels whose definition `changed`.
     */
    #grouped(text, endedLines) {
        const changed = new Set();
        const read = (blocks) => {
            for (const label of this.#definitions.read(this.#written(blocks, endedLines)))
                changed.add(label);
            return this.#definitions.current;
        };
        const continued = this.#continued(text);
        if (continued !== null) {
            const groups = grouped(continued.blocks, this.#rules, read(continued.blocks));
            if (partsFit(groups))
                return { groups, resumed: continued.resumed, changed };
        }
        const rest = text.slice(this.#settledLength);
        const blocks = lexedBlocks(rest, this.#rules) ?? [
            {
                kind: 'tokens',
                source: rest,
                tasks: drawnTasks(lexBlocks(rest), this.#rules),
                definitions: keptIn(rest),
                tokens: [],
            },
        ];
        return { groups: grouped(blocks, this.#rules, read(blocks)), resumed: undefined, changed };
    }
    /**
     * The blocks of the text from the open blocks on, read again from where the last update's
     * continuation says; `null` when there's none, or when it no longer starts there.
     */
    #continued(text) {
        const continuation = this.#continuation;
        if (continuation === undefined)
            return null;
        const { before, from, list } = continuation;
        if (list !== undefined) {
            const rest = partedRest(text, list, this.#rules);
            return rest === null ? null : { blocks: [...before, ...rest.blocks], resumed: rest.resumed };
        }
        const rest = lexedBlocks(text.slice(from), this.#rules);
        return rest === null ? null : { blocks: [...before, ...rest], resumed: undefined };
    }
}
