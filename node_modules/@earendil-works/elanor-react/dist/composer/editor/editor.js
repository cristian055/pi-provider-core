import { announce } from '../../announce/announce.js';
import { createChangeEventDetails } from '../../utils/change-event-details.js';
import { isApple } from '../../utils/platform.js';
import { History } from './history.js';
import { offsetText, normalize, valueLength, caretAt, sliceValue, sameValue, sameContent, removedChips, replaceRange, chipAt, chipsOf, offsetOfChip, withNewIds } from './model.js';
import { withSpaces } from './spacing.js';
import { EditorView } from './view.js';

// Derived from TokenInput in vercel-labs/ui (https://github.com/vercel-labs/ui), Copyright 2026
// Vercel, Inc., licensed under the Apache License, Version 2.0, and modified. See
// THIRD-PARTY-NOTICES in this package.
//
// What the browser is about to do, and what it did, turned into edits of the value. Typing at a
// caret goes through natively, so spelling, autocorrect and input methods keep working, and the
// input event reads it back; so do deletions within plain text. Everything that would touch a
// chip, new lines, paste, drop, cut and undo are cancelled and applied to the value, so one
// keystroke removes one chip in every engine and the history is the editor's.
/** Per `historyKey`; the least recently shown is dropped first. */ const HISTORIES_KEPT = 20;
const escapeHtml = (text)=>text.replace(/[&<>"]/g, (character)=>`&#${character.charCodeAt(0)};`);
const CLIP = 'data-composer-clip';
// The random part keeps this page's copies apart from those other tabs left on the clipboard.
const CLIP_PAGE = Math.random().toString(36).slice(2, 10);
let clips = 0;
const granularity = (type)=>type.includes('Word') ? 'word' : type.includes('Line') ? 'lineboundary' : 'character';
function allowsChip(policy, chip) {
    if (policy === true || policy === false) return policy;
    return policy(chip);
}
/** Create one per `Composer.Root`. */ class Editor {
    #options;
    /**
   * The value committed or shown last. Edits build on it, since a controlled value comes back only
   * once the controlling component renders.
   */ #latest;
    /** Values given to `show` by identity, normalized, so a value passed back keeps its form. */ #normalized;
    #histories;
    #historyKey;
    #history;
    #edit;
    #cleared;
    #element;
    #view;
    #focused;
    /** A pointer press places its own caret, so focusing doesn't restore the last one. */ #pressing;
    /** The last press's `pointerType`: a finger's starts no drag. */ #pressedBy;
    /**
   * The chip a press hit, to select at the click. A finger's press in the focused editor leaves it
   * unset: that press selects the chip at once.
   */ #pressedChip;
    /** Where `insert` goes while the editor is blurred. */ #selection;
    /**
   * Bumped when `#latest`'s content or draft changes, so `details.insert` knows its offsets still
   * hold. Not compared by identity: a parent's equal copy keeps them, a draft sharing one doesn't.
   */ #revision;
    #composingNow;
    /** Also marks the prompt, so its placeholder hides while composed text isn't in the value yet. */ get #composing() {
        return this.#composingNow;
    }
    set #composing(next) {
        this.#composingNow = next;
        this.#element?.toggleAttribute('data-composing', next);
    }
    /**
   * A value from outside came, or an edit was made, while an input method composed: the DOM shows
   * it at `compositionend`, with the caret here, and drops what the input method committed.
   */ #stale;
    /**
   * The chip selected for removal, kept while the caret stays at `caret`. Only its information fill
   * shows it, with the caret collapsed: iOS draws a native range over a chip across the rest of the
   * line, with handles.
   */ #armedChip;
    get #armed() {
        return this.#armedChip;
    }
    // Mirrored on the element, so the Composer's CSS can hide the caret beside the armed chip.
    set #armed(armed) {
        this.#armedChip = armed;
        this.#element?.toggleAttribute('data-chip-armed', armed !== undefined);
    }
    /** Where the last typing or deletion left the caret. An edit anywhere else starts a new step. */ #lastEnd;
    #afterSpace;
    #dragged;
    /** Cmd/Ctrl+Shift+V is down: the next paste is text as text. */ #plainPaste;
    /** Pasting this copy back here restores its chips. */ #clip;
    #keyHandler;
    #recall;
    #listeners;
    #valueListeners;
    #hostListeners;
    #hosts;
    /** The chips in the selection and the armed one, as `data-selected` shows them. */ #selected;
    /** Renamed copies by source chip and id, so a value with duplicates normalizes to equal chips. */ #renamed;
    constructor(options, given, historyKey){
        this.#normalized = new WeakMap();
        this.#histories = new Map();
        this.#cleared = false;
        this.#focused = false;
        this.#pressing = false;
        this.#pressedBy = '';
        this.#selection = null;
        this.#revision = 0;
        this.#composingNow = false;
        this.#lastEnd = -1;
        this.#afterSpace = false;
        this.#plainPaste = false;
        this.#listeners = new Set();
        this.#valueListeners = new Set();
        this.#hostListeners = new Set();
        this.#hosts = [];
        this.#selected = new Set();
        this.#renamed = new WeakMap();
        this.bind = (element)=>{
            if (!element) return undefined;
            this.#element = element;
            this.#view = new EditorView(element, (chip)=>this.options.getChipDescription(chip), ()=>{
                this.#hosts = this.#view?.hosts() ?? [];
                for (const listener of [
                    ...this.#hostListeners
                ])listener();
            });
            this.#view.render(this.#latest);
            const unbind = this.#listen(element);
            return ()=>{
                unbind();
                this.#armed = undefined;
                // A prompt removed while an input method composed gets no `compositionend`.
                this.#composing = false;
                this.#stale = undefined;
                this.#element = undefined;
                this.#view = undefined;
                this.#hosts = [];
                for (const listener of [
                    ...this.#hostListeners
                ])listener();
            };
        };
        /**
   * Root portals `renderChip(chip)` into each `content`. The same array until hosts come or
   * go.
   */ this.hosts = ()=>this.#hosts;
        /** For Root's chip portals: fires when hosts come or go. */ this.subscribeHosts = (listener)=>{
            this.#hostListeners.add(listener);
            return ()=>this.#hostListeners.delete(listener);
        };
        this.#rename = (chip, id)=>{
            let byId = this.#renamed.get(chip);
            if (!byId) {
                byId = new Map();
                this.#renamed.set(chip, byId);
            }
            let renamed = byId.get(id);
            if (!renamed) {
                renamed = {
                    ...chip,
                    id
                };
                byId.set(id, renamed);
            }
            return renamed;
        };
        this.isChipSelected = (id)=>this.#selected.has(id);
        this.subscribe = (listener)=>{
            this.#listeners.add(listener);
            return ()=>this.#listeners.delete(listener);
        };
        this.subscribeValue = (listener)=>{
            this.#valueListeners.add(listener);
            return ()=>this.#valueListeners.delete(listener);
        };
        this.getValue = ()=>this.#latest;
        this.takesFiles = (event)=>this.options.editable && this.options.onAttach !== undefined && this.#dragged === undefined && (event.dataTransfer?.types.includes('Files') ?? false);
        /** Files go in at the caret the person placed, not under the pointer. */ this.dropFiles = (event)=>{
            const files = [
                ...event.dataTransfer?.files ?? []
            ];
            if (!this.takesFiles(event) || !files.length) return false;
            this.#endComposition();
            this.#attach(files, this.#fileCaret(), {
                reason: 'drop',
                event
            });
            return true;
        };
        this.handleKeyDown = (event)=>{
            // Paste as text, on the key: browsers differ in what the paste event carries. The paste comes
            // before the key's keyup, which clears it. With Alt too, as Safari's Paste and Match Style
            // (⌥⇧⌘V), whose `key` is a symbol, so the key's place counts as well.
            this.#plainPaste = (isApple() ? event.metaKey : event.ctrlKey) && event.shiftKey && (event.key.toLowerCase() === 'v' || event.code === 'KeyV');
            if (event.defaultPrevented || this.#composingKey(event)) return;
            if (this.#keyHandler?.(event)) {
                event.preventDefault();
                return;
            }
            const mod = isApple() ? event.metaKey : event.ctrlKey;
            const key = event.key.toLowerCase();
            if (mod && !event.altKey && key === 'z') {
                event.preventDefault();
                if (this.options.editable) {
                    this.#applyStep(event.shiftKey ? 'history-redo' : 'history-undo', event);
                }
                return;
            }
            if (!isApple() && event.ctrlKey && key === 'y') {
                event.preventDefault();
                if (this.options.editable) this.#applyStep('history-redo', event);
                return;
            }
            // While a list at the caret is open, the keys it doesn't take edit the text: no chip is
            // selected, and the arrows move past a chip in one press.
            const listOpen = this.#keyHandler !== undefined;
            // A selected chip goes with Backspace or Delete, as a selection does. On the key: WebKit fires
            // no `beforeinput` for Backspace at the start of the text.
            const armed = listOpen ? undefined : this.#find(this.#armed?.id);
            if (armed && (event.key === 'Backspace' || event.key === 'Delete') && !event.altKey) {
                event.preventDefault();
                if (this.options.editable) this.#removeChip(armed.chip, armed.at, event, event.key === 'Backspace');
                return;
            }
            if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && !mod && !event.altKey) {
                this.#arrowBesideChip(event);
                return;
            }
            if (mod && (key === 'b' || key === 'i' || key === 'u')) {
                event.preventDefault();
                return;
            }
            if (event.key === 'Enter') {
                const { onSubmit, submitShortcut } = this.options;
                // Alt is allowed with either shortcut; `onSubmit` reads `event.altKey`.
                const submits = !event.shiftKey && (submitShortcut === 'enter' ? !event.ctrlKey && !event.metaKey : mod);
                if (!submits || !onSubmit || !this.options.editable) return;
                event.preventDefault();
                if (this.options.reportValidity()) onSubmit(this.#latest, {
                    event
                });
            }
        };
        this.actions = {
            focus: ({ at = 'end' } = {})=>{
                const element = this.#element;
                if (!element) return;
                element.focus({
                    preventScroll: true
                });
                const length = valueLength(this.#latest);
                const caret = at === 'start' ? caretAt(0) : at === 'end' ? caretAt(length) : this.#selection ?? caretAt(length);
                this.#view?.select(this.#clamp(caret));
            },
            blur: ()=>this.#element?.blur(),
            insert: (content, { at = 'caret', startLine = false, reason = 'imperative-action', event, space = false } = {})=>{
                if (!this.options.editable) return false;
                // The insert rewrites the text an input method composes, which ends its composition, often
                // without `compositionend`.
                this.#endComposition();
                const length = valueLength(this.#latest);
                const range = at === 'end' ? caretAt(length) : at === 'caret' ? this.#caret() : at;
                const given = typeof content === 'string' || 'id' in content ? [
                    content
                ] : content;
                const before = offsetText(sliceValue(this.#latest, 0, range.start));
                const segments = startLine && before !== '' && !before.endsWith('\n') ? [
                    '\n',
                    ...given
                ] : given;
                return this.#insert(space ? withSpaces(this.#latest, range, segments) : segments, range, event, reason);
            },
            undo: ()=>this.#applyStep('history-undo'),
            redo: ()=>this.#applyStep('history-redo'),
            clearHistory: (historyKey = this.#historyKey)=>{
                if (historyKey !== this.#historyKey) {
                    this.#histories.delete(historyKey);
                    return;
                }
                // You may clear the history before Root shows the value it starts from, such as when
                // sending, so the next value shown starts it.
                this.#history = new History({
                    value: this.#latest,
                    selection: null
                });
                this.#histories.set(historyKey, this.#history);
                this.#edit = undefined;
                this.#cleared = true;
                this.#recall = undefined;
            },
            submit: (event)=>{
                if (!this.options.editable) return;
                this.takeComposed();
                this.options.onSubmit?.(this.#latest, {
                    event
                });
            },
            getValue: ()=>this.#composing && !this.#stale && this.#view ? normalize(this.#view.read(), this.#rename) : this.#latest,
            attach: (files)=>{
                if (files.length) this.#attach(files, this.#fileCaret(), {
                    reason: 'api'
                });
            },
            atEdge: (edge)=>{
                const view = this.#view;
                const range = view?.selection();
                if (!this.#focused || !view || !range || range.start !== range.end) return false;
                if (this.#armed || this.#composing) return false;
                // A line break between the caret and the edge settles it; within a line, the layout does.
                const text = offsetText(this.#latest);
                const caret = range.start;
                if (edge === 'up') {
                    if (text.slice(0, caret).includes('\n')) return false;
                    return caret === 0 || view.onSameLine(0, this.#charAtCaret(text, caret, 'up'));
                }
                if (text.includes('\n', caret)) return false;
                return caret === text.length || view.onSameLine(text.length - 1, this.#charAtCaret(text, caret, 'down'));
            }
        };
        /**
   * Commits the text an input method composes, which goes on composing, so sending has it. A value
   * from outside before `compositionend`, such as a reset after sending, replaces it then.
   */ this.takeComposed = ()=>{
            const view = this.#view;
            if (!this.#composing || this.#stale || !view) return;
            this.#commit(view.read(), view.selection(), 'input-change', undefined, {
                deferred: true
            });
        };
        this.#options = options;
        const value = this.#normalizeGiven(given);
        this.#latest = value;
        this.#historyKey = historyKey;
        this.#history = new History({
            value,
            selection: null
        });
        this.#histories.set(historyKey, this.#history);
    }
    /** The latest, which events read. */ get options() {
        return this.#options;
    }
    /** Root calls it in a layout effect, not during render, then calls `show`. */ setOptions(options) {
        this.#options = options;
    }
    #rename;
    #normalizeGiven(given) {
        let value = this.#normalized.get(given);
        if (!value) {
            const normalized = normalize(given, this.#rename);
            value = sameValue(normalized, given) ? given : normalized;
            this.#normalized.set(given, value);
        }
        return value;
    }
    /**
   * Root calls it after every render, and must re-render on every commit, even when the
   * controlling component ignores the change (with a state tick in `onChange`, say): only then is
   * an edit it didn't take replaced by its value. Another `historyKey` switches to that key's
   * history.
   * A value from outside, like a controlled reset after sending, is its own undo step; the value
   * this editor sent, passed back, isn't, and puts the caret at the end. While an input method
   * composes, a value from outside waits for `compositionend`, then replaces the text composed:
   * rewriting that text breaks the input method.
   */ show(given, historyKey) {
        const value = this.#normalizeGiven(given);
        if (historyKey !== this.#historyKey) this.#switchHistory(historyKey, value);
        const edit = this.#edit;
        this.#edit = undefined;
        // The controlling component took the pending edit, maybe as a copy: it enters the history
        // now, also the one after `clearHistory` when no value from outside came between.
        if (edit && sameContent(value, edit.value)) {
            this.#cleared = false;
            if (edit.prior) this.#history.record(edit.prior);
            this.#history.record({
                value,
                selection: edit.selection
            }, edit.group);
        }
        // Nothing new, such as a render for something else.
        if (value === this.#latest) return;
        if (this.#cleared) {
            // The first value after `clearHistory` starts the new history.
            this.#cleared = false;
            this.#history = new History({
                value,
                selection: null
            });
            this.#histories.set(historyKey, this.#history);
        } else if (!sameContent(value, this.#history.current().value)) {
            // A value from outside: a reset, a draft, or the controlling component's value in place of
            // an edit it didn't take. It's an undo step of its own.
            this.#history.record({
                value,
                selection: null
            });
        }
        const previous = this.#latest;
        this.#latest = value;
        // A copy, as from a parent that copies the value or its chips on every render, keeps the text
        // and the caret, also an input method's.
        if (sameContent(value, previous)) this.#view?.updateChips(value);
        else {
            this.#armed = undefined;
            this.#revision += 1;
            if (this.#composing) this.#stale = caretAt(valueLength(value));
            else if (!edit) this.#render(caretAt(valueLength(value)));
            else if (sameContent(value, edit.before.value)) this.#render(edit.before.selection ?? edit.selection);
            else this.#render(edit.selection);
        }
        this.#emitValue();
    }
    /** Takes up `historyKey`'s history where it was left, or starts one at `value`. */ #switchHistory(historyKey, value) {
        // A recall there ends, and the message stays that draft.
        this.#history.seal();
        this.#recall = undefined;
        this.#historyKey = historyKey;
        this.#history = this.#histories.get(historyKey) ?? new History({
            value,
            selection: null
        });
        // Map order is recency: re-insert, then drop from the front.
        this.#histories.delete(historyKey);
        this.#histories.set(historyKey, this.#history);
        for (const key of this.#histories.keys())if (this.#histories.size > HISTORIES_KEPT) this.#histories.delete(key);
        this.#edit = undefined;
        this.#armed = undefined;
        this.#selection = null;
        this.#lastEnd = -1;
        this.#revision += 1;
    }
    #render(selection, event) {
        const hosts = this.#hosts;
        this.#view?.render(this.#latest);
        if (!selection || !this.#focused) return;
        this.#selection = this.#clamp(selection);
        const moved = this.#view?.select(this.#selection);
        // Native input already scrolls its caret. A selection set in code needs our help, but a
        // new chip has no width until Root commits its portal, and may then wrap to the next line.
        if (hosts === this.#hosts && (moved || event?.type !== 'input')) this.#view?.reveal(this.#selection.end);
    }
    /** After Root commits the chip portals, reveal the current caret, not one from an earlier edit. */ hostsRendered(hosts) {
        if (!this.#focused || hosts !== this.#hosts) return;
        const offset = this.#view?.focusOffset();
        if (offset != null) this.#view?.reveal(offset);
    }
    #clamp({ start, end }) {
        const length = valueLength(this.#latest);
        return {
            start: Math.min(start, length),
            end: Math.min(end, length)
        };
    }
    /**
   * `onChange` may cancel.
   *
   * Undo steps: an edit enters the history only once Root shows it back (`show`). Typing and
   * deleting (`group` `insert` and `delete`) join the open step of their group while each edit
   * starts where the last one ended (`at` and `#lastEnd`) within `GROUP_PAUSE`. Typing joins one
   * step until a new word starts after a space (`#afterSpace`). `seal()` closes the open step.
   * Recalled messages (`group` `recall`) replace one another in one step until another edit.
   * Every other edit (paste, drop, cut, one key on a chip, `insert`, an input method's commit, a
   * form reset) is a step of its own; a paste `getPastedValue` changed records its text as the
   * step before it (`prior`). Undo and redo move through the history without recording.
   */ #commit(next, selection, reason, event, { group, at, record = true, prior, deferred = false } = {}) {
        if (group && at !== undefined && at !== this.#lastEnd) this.#history.seal();
        const before = this.#latest;
        const value = normalize(next, this.#rename);
        const render = (shown)=>{
            if (!deferred) this.#render(shown, event);
        };
        if (sameValue(before, value)) {
            render(selection);
            return false;
        }
        const removed = removedChips(before, value);
        const details = createChangeEventDetails(reason, event, undefined, {
            removedChips: removed
        });
        this.options.onChange(value, details);
        if (details.isCanceled) {
            // A canceled edit the browser already made comes out of the DOM.
            render(this.#selection);
            return false;
        }
        this.#armed = undefined;
        this.#latest = value;
        this.#revision += 1;
        this.#edit = record ? {
            value,
            selection,
            group,
            prior,
            before: {
                value: before,
                selection: this.#selection
            }
        } : undefined;
        if (selection) this.#selection = selection;
        this.#lastEnd = group && selection ? selection.end : -1;
        render(selection);
        if (removed.length && this.#element) {
            const message = this.options.getChipRemovedMessage ?? ((chip)=>`Removed ${chip.label}`);
            // Joined, so several chips removed at once are one message.
            announce(removed.map(message).join('. '), this.#element);
        }
        this.#emitValue();
        return true;
    }
    /** For a form's reset event. `false` when nothing changed or `onChange` canceled it. */ reset(value, event) {
        this.#armed = undefined;
        const caret = caretAt(valueLength(value));
        const deferred = this.#composing;
        const reset = this.#commit(value, caret, 'form-reset', event, {
            deferred
        });
        if (reset && deferred) this.#stale = caret;
        return reset;
    }
    #emit() {
        for (const listener of [
            ...this.#listeners
        ])listener();
    }
    #emitValue() {
        for (const listener of [
            ...this.#valueListeners
        ])listener();
        this.#emit();
    }
    #insert(content, range, event, reason, prior) {
        const next = replaceRange(this.#latest, range, content);
        const end = range.start + valueLength(content);
        return this.#commit(next, caretAt(end), reason, event, {
            prior
        });
    }
    #insertTyped(text, range, event) {
        // A new word starts a new undo step (see "Undo steps" on `#commit`).
        if (this.#afterSpace && /\S/.test(text)) this.#history.seal();
        this.#afterSpace = /\s$/.test(text);
        this.#commit(replaceRange(this.#latest, range, [
            text
        ]), caretAt(range.start + text.length), 'input-change', event, {
            group: 'insert',
            at: range.start
        });
    }
    /** Reads native typing, deletions and IME text back from the DOM. */ #readBack(event) {
        const view = this.#view;
        if (!view) return;
        if (!this.options.editable) {
            view.render(this.#latest);
            return;
        }
        const next = view.read();
        const selection = view.selection() ?? caretAt(valueLength(next));
        const deleting = event?.inputType.startsWith('delete') ?? false;
        const text = deleting ? '' : event?.data ?? '';
        // See "Undo steps" on `#commit`.
        if (this.#afterSpace && /\S/.test(text)) this.#history.seal();
        if (text) this.#afterSpace = /\s$/.test(text);
        // Where the edit started. The DOM's selection has already moved, so a deletion's start is the
        // caret before it: `#selection`, which the last commit or `selectionchange` set. Backspace
        // then joins the step while each deletion starts where the last one left the caret. Typing
        // starts where its text does.
        const at = deleting ? this.#selection?.end ?? selection.end : selection.end - text.length;
        this.#commit(next, selection, 'input-change', event, event ? {
            group: deleting ? 'delete' : 'insert',
            at
        } : {});
    }
    /**
   * `select` becomes `whole` while a list at the caret is open or for a chip that isn't selectable.
   */ #deletion(chip) {
        const { chipDeletion } = this.options;
        const deletion = typeof chipDeletion === 'function' ? chipDeletion(chip) : chipDeletion;
        return deletion === 'select' && (this.#keyHandler || !allowsChip(this.options.chipSelectable, chip)) ? 'whole' : deletion;
    }
    /**
   * `empty`: collapsed in the DOM. A range over zero-width spaces only has equal offsets but isn't
   * empty.
   */ #targetOf(event) {
        const [target] = event.getTargetRanges();
        const view = this.#view;
        if (!target || !view) return null;
        const start = view.offsetAt(target.startContainer, target.startOffset);
        const end = view.offsetAt(target.endContainer, target.endOffset);
        return {
            range: {
                start: Math.min(start, end),
                end: Math.max(start, end)
            },
            empty: target.collapsed
        };
    }
    /**
   * The browser deletes plain text. The editor takes over when a chip is beside a collapsed caret
   * or inside the target range, or when only zero-width spaces are in the way.
   */ #delete(event) {
        const view = this.#view;
        const range = view?.selection();
        if (!view || !range) return;
        const type = event.inputType;
        // Cut and drag have events of their own.
        if (type === 'deleteByCut' || type === 'deleteByDrag') {
            event.preventDefault();
            return;
        }
        const take = ()=>{
            if (!event.cancelable) return false;
            event.preventDefault();
            this.#armed = undefined;
            return true;
        };
        if (range.start === range.end && /^delete(Content|Word)/.test(type)) {
            // A selected chip goes with either key, as a selection does: see `handleKeyDown`, which
            // takes the keys first unless the keyboard sends none (key 229).
            const backward = type.includes('Backward');
            const neighbour = this.#find(this.#armed?.id)?.at ?? (backward ? range.start - 1 : range.start);
            const chip = chipAt(this.#latest, neighbour);
            if (chip && event.cancelable) {
                event.preventDefault();
                this.#removeChip(chip, neighbour, event, backward);
                return;
            }
        }
        const target = this.#targetOf(event);
        if (!target) return;
        const reach = target.range;
        if (reach.start !== reach.end) {
            if (chipsOf(sliceValue(this.#latest, reach.start, reach.end)).length === 0) {
                this.#armed = undefined;
                return;
            }
            if (take()) this.#remove(reach, range, event);
            return;
        }
        // The browser's target holds only zero-width spaces, as for Delete after a final chip: it would
        // delete a chip's caret stop and nothing visible. Extend from the caret as far as the browser's
        // deletion would reach (`Selection.modify`, with its word and line rules) and delete that, if
        // anything.
        if (target.empty || !take()) return;
        const selection = document.getSelection();
        if (!selection) return;
        view.select(range);
        selection.modify('extend', type.includes('Backward') ? 'backward' : 'forward', granularity(type));
        const extended = view.selection();
        if (extended && extended.start !== extended.end) this.#remove(extended, range, event);
    }
    #remove(reach, from, event) {
        this.#commit(replaceRange(this.#latest, reach, []), caretAt(reach.start), 'input-change', event, {
            group: 'delete',
            at: from.end
        });
    }
    /** A selected (armed) chip is removed whole, whatever its `chipDeletion`. */ #removeChip(chip, offset, event, backward) {
        const deletion = this.#armed?.id === chip.id ? 'whole' : this.#deletion(chip);
        const range = {
            start: offset,
            end: offset + 1
        };
        if (deletion === 'select') {
            this.#arm(chip, backward ? offset + 1 : offset, backward ? 'Backspace' : 'Delete');
            return;
        }
        this.#armed = undefined;
        const text = deletion === 'revert' ? this.options.toText([
            chip
        ]) : '';
        this.#commit(replaceRange(this.#latest, range, [
            text
        ]), caretAt(offset + text.length), 'input-change', event);
    }
    /** The chip with `id` in the value, and its offset. */ #find(id) {
        const at = id === undefined ? undefined : offsetOfChip(this.#latest, id);
        const chip = at === undefined ? undefined : chipAt(this.#latest, at);
        return chip && at !== undefined ? {
            chip,
            at
        } : undefined;
    }
    /** The chip whose host `target` is in. */ #chipOf(target) {
        return this.#find(this.#view?.chipHostAt(target)?.chip.id);
    }
    /**
   * A press on a chip selects it; on one that isn't selectable, it puts the caret on the chip's side
   * nearer the press.
   */ #press({ chip, at }, event) {
        if (allowsChip(this.options.chipSelectable, chip)) {
            this.#arm(chip, at + 1, 'Backspace');
            return;
        }
        this.#armed = undefined;
        this.#selection = caretAt(this.#view?.offsetAtPoint(event.clientX, event.clientY) ?? at + 1);
        this.#view?.select(this.#selection);
    }
    #arm(chip, caret, key) {
        this.#armed = {
            id: chip.id,
            caret
        };
        this.#view?.select(caretAt(caret));
        this.#selection = caretAt(caret);
        this.#markSelected(caretAt(caret));
        if (!this.#element) return;
        const { getChipSelectedMessage, getChipDescription } = this.options;
        const description = getChipDescription(chip);
        announce(getChipSelectedMessage?.(chip, key) ?? `${chip.label}${description ? `, ${description}` : ''}, selected. Press ${key} to remove it`, this.#element);
    }
    /** Shows the previous or next undo step without recording it. */ #applyStep(reason, event) {
        const step = reason === 'history-undo' ? this.#history.undo() : this.#history.redo();
        if (!step) return;
        this.#armed = undefined;
        this.#commit(step.value, step.selection ?? caretAt(valueLength(step.value)), reason, event, {
            record: false
        });
    }
    #writeClipboard(data, range) {
        if (!data) return;
        const value = sliceValue(this.#latest, range.start, range.end);
        const text = this.options.toText(value);
        const id = `${CLIP_PAGE}-${clips += 1}`;
        this.#clip = {
            id,
            value
        };
        data.setData('text/plain', text);
        data.setData('text/html', `<span ${CLIP}="${id}">${escapeHtml(text)}</span>`);
    }
    /** The value of a copy from this editor. */ #ownClip(data) {
        const clip = this.#clip;
        const pasted = new RegExp(`${CLIP}="([^"]+)"`).exec(data?.getData('text/html') ?? '')?.[1];
        return clip && pasted === clip.id ? clip.value : undefined;
    }
    #markSelected(range) {
        const ids = new Set(chipsOf(sliceValue(this.#latest, range.start, range.end)).map((chip)=>chip.id));
        if (this.#armed) ids.add(this.#armed.id);
        this.#setSelected(ids);
    }
    #setSelected(ids) {
        this.#view?.mark('data-selected', ids);
        const changed = ids.size !== this.#selected.size || [
            ...ids
        ].some((id)=>!this.#selected.has(id));
        this.#selected = ids;
        if (changed) this.#emit();
    }
    textBeforeCaret() {
        const view = this.#focused ? this.#view : undefined;
        const range = view?.selection();
        if (!view || !range || range.start !== range.end) return null;
        return offsetText(sliceValue(this.#composing ? view.read() : this.#latest, 0, range.start));
    }
    caretRect(offset) {
        return this.#view?.rectAt(offset) ?? null;
    }
    element() {
        return this.#element ?? null;
    }
    setKeyHandler(handler) {
        this.#keyHandler = handler;
        if (!handler || !this.#armed) return;
        this.#armed = undefined;
        this.#markSelected(this.#selection ?? caretAt(0));
    }
    /**
   * Safari sends the key that ends a composition after its end, as key 229. A keyboard that sends
   * Enter as 229 (`key` "Unidentified", on some Android keyboards) gets a new line.
   */ #composingKey(event) {
        return event.isComposing || this.#composing || event.keyCode === 229;
    }
    recallKey(event, messages, from) {
        const edge = event.key === 'ArrowUp' ? 'up' : event.key === 'ArrowDown' ? 'down' : undefined;
        if (!edge || event.defaultPrevented || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey || this.#composingKey(event) || !this.options.editable || this.#keyHandler) return false;
        const recall = this.recalling() ? this.#recall : undefined;
        if (!recall && (edge === 'down' || from === 'empty' && valueLength(this.#latest) > 0)) return false;
        if (!this.actions.atEdge(edge)) return false;
        const at = recall ? this.#indexOf(recall, messages) : -1;
        let index = at === -1 ? messages.length : at;
        let message;
        do {
            index += edge === 'up' ? -1 : 1;
            message = messages[index];
        }while (message && this.#shows(message))
        if (message) this.#showRecalled(message, index, recall?.draft ?? this.#latest, event);
        else if (edge === 'down' && recall) this.#restoreDraft(recall, event);
        else return false;
        return true;
    }
    recalling() {
        return this.#recall !== undefined && sameValue(this.#recall.shown, this.#latest);
    }
    /**
   * Where the message shown is in `messages`, which may have changed since: at the same index, by
   * identity elsewhere, as in a list trimmed from the front, or, in one built anew on every render,
   * by content nearest the same index, earlier first, so a message sent twice stays apart from its
   * copy. `-1` when it's gone, and the recall starts again from the newest.
   */ #indexOf(recall, messages) {
        if (messages[recall.index] === recall.message) return recall.index;
        const at = messages.lastIndexOf(recall.message);
        if (at !== -1) return at;
        for(let distance = 0; distance <= recall.index + messages.length; distance += 1){
            for (const index of [
                recall.index - distance,
                recall.index + distance
            ]){
                const message = messages[index];
                if (message && this.#shows(message)) return index;
            }
        }
        return -1;
    }
    /** Chips by id: a message with chips is the text also when its chips are copies. */ #shows(message) {
        // SAFETY: as with `ComposerValue<T>` in the hooks, the caller names this editor's chip type.
        return sameContent(this.#normalizeGiven(message), this.#latest);
    }
    /** The first recall is an undo step of its own; the next ones replace it. */ #showRecalled(message, index, draft, event) {
        // SAFETY: as in `#shows`.
        const given = message;
        const shown = this.#commit(given, caretAt(valueLength(given)), 'list-navigation', event, {
            group: 'recall'
        });
        if (shown) this.#recall = {
            message,
            index,
            shown: this.#latest,
            draft
        };
    }
    /**
   * Shows the draft again. While the recall's undo step is the current one, it goes, and the draft
   * is the step before it again; otherwise, after an undo and a redo, the draft is a new step.
   */ #restoreDraft(recall, event) {
        const onRecall = this.#history.current().value === recall.shown;
        const before = onRecall ? this.#history.previous() : undefined;
        const { draft } = recall;
        // A draft equal to the message shown needs no change, but the recall still ends.
        const back = sameValue(draft, this.#latest) || this.#commit(draft, caretAt(valueLength(draft)), 'list-navigation', event, {
            record: !(before && sameValue(before.value, draft))
        });
        if (!back) return;
        if (onRecall) this.#history.drop();
        this.#recall = undefined;
    }
    /**
   * Left or Right towards a chip beside the caret: the first press selects it for removal, as a
   * press on it does, and the second moves the caret past it; in a read-only prompt, while a list at
   * the caret is open, or for a chip that isn't selectable, the first moves past. With Shift, the
   * selection's moving end goes past the chip in one press. The editor moves the caret: the
   * zero-width spaces around a host are caret stops of their own to the browser, which would cost
   * one more press.
   */ #arrowBesideChip(event) {
        const view = this.#view;
        const range = view?.selection();
        const focus = view?.focusOffset();
        if (!view || !this.#element || !range || focus == null) return;
        if (!event.shiftKey && range.start !== range.end) return;
        const before = chipAt(this.#latest, focus - 1);
        const after = chipAt(this.#latest, focus);
        // Reading the direction recalculates styles, so only with a chip beside the caret.
        if (!before && !after) return;
        const forward = event.key === 'ArrowRight' !== (getComputedStyle(this.#element).direction === 'rtl');
        const chip = forward ? after : before;
        if (!chip) return;
        event.preventDefault();
        const past = forward ? focus + 1 : focus - 1;
        if (event.shiftKey) {
            view.extendTo(past);
            return;
        }
        if (this.options.editable && !this.#keyHandler && this.#armed?.id !== chip.id && allowsChip(this.options.chipSelectable, chip)) {
            this.#arm(chip, focus, forward ? 'Delete' : 'Backspace');
            return;
        }
        this.#armed = undefined;
        this.#selection = caretAt(past);
        view.select(this.#selection);
    }
    /**
   * A character on the caret's line. Where a line wraps, the caret before its first character
   * shows on either line, so each edge measures the character away from it: the one after the
   * caret for `up`, the one before for `down`. A caret at a wrap then takes one press more:
   * ArrowUp moves it to the line's start, ArrowDown to its end.
   */ #charAtCaret(text, caret, edge) {
        if (edge === 'up') return caret < text.length && text[caret] !== '\n' ? caret : caret - 1;
        return caret > 0 && text[caret - 1] !== '\n' ? caret - 1 : caret;
    }
    pick(files, event) {
        this.#attach(files, this.#fileCaret(), {
            reason: 'picker',
            event
        });
    }
    /**
   * The last caret, also while blurred, clamped: a value shown since may be shorter. The end
   * before there was one.
   */ #caret() {
        return this.#clamp(this.#selection ?? caretAt(valueLength(this.#latest)));
    }
    /** Files never replace selected text: they go after it, at its logical end. */ #fileCaret() {
        return caretAt(this.#caret().end);
    }
    /**
   * Commits pending IME text, as one step of its own, also before an edit that may land beside it;
   * or shows the value from outside that came meanwhile.
   */ #endComposition() {
        if (!this.#composing) return;
        this.#composing = false;
        const stale = this.#stale;
        if (!stale) {
            this.#readBack(undefined);
            return;
        }
        this.#stale = undefined;
        this.#render(stale);
    }
    /** `details.insert` refuses once the text changed: `at` is an offset into what `onAttach` saw. */ #attach(files, at, source) {
        const { onAttach } = this.options;
        if (!onAttach) return;
        const seen = this.#revision;
        const how = insertOptionsFor(source);
        onAttach(files, {
            ...source,
            at,
            insert: (content)=>{
                this.#endComposition();
                return this.#revision === seen && this.actions.insert(content, {
                    ...how,
                    at,
                    space: true
                });
            }
        });
    }
    #listen(element) {
        const view = ()=>this.#view;
        const onBeforeInput = (event)=>{
            const type = event.inputType;
            if (!this.options.editable) {
                event.preventDefault();
                return;
            }
            if (type === 'historyUndo' || type === 'historyRedo') {
                event.preventDefault();
                this.#applyStep(type === 'historyUndo' ? 'history-undo' : 'history-redo', event);
                return;
            }
            // Where the edit starts, also for a key right after an arrow, before `selectionchange`.
            const range = view()?.selection();
            if (range) this.#selection = range;
            // Also during IME composition: deleting a chip beside it is the editor's job.
            if (type.startsWith('delete')) {
                this.#delete(event);
                return;
            }
            // Composition is never cancelled: the input method owns it until it ends.
            if (type === 'insertCompositionText' || this.#composing) return;
            if (!range) return;
            if (type === 'insertText' || type === 'insertReplacementText') {
                const text = event.data ?? event.dataTransfer?.getData('text/plain') ?? '';
                const target = this.#targetOf(event)?.range ?? range;
                // Typing at a caret in text goes through, so the input event reads it.
                if (type === 'insertText' && target.start === target.end && !view()?.inHost(document.getSelection()?.anchorNode ?? null)) return;
                event.preventDefault();
                this.#insertTyped(text, target, event);
                return;
            }
            event.preventDefault();
            if (type === 'insertParagraph' || type === 'insertLineBreak') this.#insertTyped('\n', range, event);
            else if (type === 'insertFromYank') this.#insertTyped(event.data ?? '', range, event);
        };
        const onInput = (event)=>{
            const input = event instanceof InputEvent ? event : undefined;
            // IME text is read back at `compositionend`. Listeners still get each update, for
            // suggestions. An input method may go on composing after `#endComposition`.
            if (input?.isComposing) this.#composing = true;
            if (this.#composing) {
                this.#emit();
                return;
            }
            this.#readBack(input);
        };
        const onCopy = (event)=>{
            const range = view()?.selection();
            if (!range || range.start === range.end) return;
            event.preventDefault();
            this.#writeClipboard(event.clipboardData, range);
        };
        const onCut = (event)=>{
            const range = view()?.selection();
            if (!range || range.start === range.end) return;
            event.preventDefault();
            if (!this.options.editable) return;
            this.#writeClipboard(event.clipboardData, range);
            this.#commit(replaceRange(this.#latest, range, []), caretAt(range.start), 'input-cut', event);
        };
        // Cmd/Ctrl+Shift+V pastes text as text: neither a copy's chips nor `getPastedValue`'s.
        const onPaste = (event)=>{
            event.preventDefault();
            const plain = this.#plainPaste;
            this.#plainPaste = false;
            if (!this.options.editable) return;
            this.#endComposition();
            const range = view()?.selection();
            if (!range) return;
            const files = [
                ...event.clipboardData?.files ?? []
            ];
            if (files.length && this.options.onAttach) {
                this.#attach(files, range, {
                    reason: 'paste',
                    event
                });
                return;
            }
            const data = event.clipboardData;
            const text = plainText(data);
            const own = plain ? undefined : this.#ownClip(data);
            const made = own || plain || !text ? undefined : this.options.getPastedValue?.(text, {
                event
            });
            // Made from the text: the text as text is the step before, so Undo gives it.
            const prior = made && !sameValue(normalize(made), [
                text
            ]) ? {
                value: replaceRange(this.#latest, range, [
                    text
                ]),
                selection: caretAt(range.start + text.length)
            } : undefined;
            const content = withNewIds(own ?? made ?? [
                text
            ], replaceRange(this.#latest, range, []));
            if (!content.some((segment)=>segment !== '')) return;
            this.#insert(content, range, event, 'input-paste', prior);
        };
        let faint = 0;
        // A finger doesn't drag a chip: its long press stays the text's own selection. Any other
        // pointer, a mouse or a pen, or one whose type the engine leaves empty, makes the host
        // draggable while it is over it, so before the press, when WebKit decides whether it starts a
        // drag, and on through the press, whatever boundary events come, since Firefox decides only
        // once the pointer has moved, maybe off the chip.
        let draggableHost;
        let pressTarget = null;
        const releaseHost = ()=>{
            if (draggableHost) draggableHost.draggable = false;
            draggableHost = undefined;
        };
        const holdHost = (event)=>{
            // Also when a mouse rests on the chip a finger presses: the finger's press takes none.
            const entry = event.pointerType === 'touch' ? undefined : view()?.chipHostAt(event.target);
            const host = entry && allowsChip(this.options.chipDraggable, entry.chip) ? entry.host : undefined;
            if (host === draggableHost) return;
            releaseHost();
            if (!host) return;
            host.draggable = true;
            draggableHost = host;
        };
        const onPointerOver = (event)=>{
            if (!pressTarget) holdHost(event);
        };
        const onPointerOut = (event)=>{
            const to = event.relatedTarget;
            if (pressTarget || to instanceof Node && draggableHost?.contains(to)) return;
            releaseHost();
        };
        // The press may end anywhere; off the chip, it's no longer draggable. Chromium cancels the
        // press when a drag starts, and the drag's end releases the chip.
        const onPointerEnd = (event)=>{
            pressTarget = null;
            if (event.type === 'pointerup' && !(event.target instanceof Node && draggableHost?.contains(event.target))) releaseHost();
        };
        // A chip drags by itself unless it's in the selection, which then drags as a whole. Its chips
        // stay faint where they were until the drop. No dragging by a finger: a long press is the
        // text's own selection, and cut and paste move a chip.
        const onDragStart = (event)=>{
            this.#pressedChip = undefined;
            const current = view();
            if (!current) return;
            // A native selection drag can target the text instead of the chip under the press.
            const pressed = this.#chipOf(pressTarget ?? event.target);
            if (this.#pressedBy === 'touch' || pressed && !allowsChip(this.options.chipDraggable, pressed.chip)) {
                event.preventDefault();
                return;
            }
            const selection = current.selection();
            const range = pressed && !(selection && selection.start <= pressed.at && pressed.at < selection.end) ? {
                start: pressed.at,
                end: pressed.at + 1
            } : selection;
            if (!range || range.start === range.end) return;
            this.#dragged = range;
            this.#writeClipboard(event.dataTransfer, range);
            // A read-only prompt keeps its chips: a drag out of it copies them.
            if (!this.options.editable) return;
            const ids = new Set(chipsOf(sliceValue(this.#latest, range.start, range.end)).map(({ id })=>id));
            // After the browser drew the drag image from the chip, which stays at full strength.
            faint = requestAnimationFrame(()=>current.mark('data-dragging', ids));
        };
        const endDrag = ()=>{
            this.#dragged = undefined;
            cancelAnimationFrame(faint);
            view()?.mark('data-dragging', new Set());
            pressTarget = null;
            releaseHost();
        };
        // Text and a drag from this editor go in at the drop point; files are `Composer.InputGroup`'s.
        // Captured, as InputGroup's: a drop on a chip reaches the page's React handlers through Root's
        // portal before it bubbles here, and `preventDefault` tells them the prompt took it.
        const onDrop = (event)=>{
            if (this.takesFiles(event)) return;
            event.preventDefault();
            const source = this.#dragged;
            // Also here: `dragend` doesn't reach the editor when the drop removed the node it started on.
            endDrag();
            const current = view();
            if (!this.options.editable || !current) return;
            this.#endComposition();
            let at = current.offsetAtPoint(event.clientX, event.clientY) ?? valueLength(this.#latest);
            let value = this.#latest;
            // A drag inside the editor moves the text, unless it's dropped onto itself or Ctrl or Alt
            // copies it.
            if (source && !(event.ctrlKey || event.altKey)) {
                if (at > source.start && at < source.end) return;
                value = replaceRange(value, source, []);
                if (at >= source.end) at -= source.end - source.start;
            }
            const content = withNewIds(source ? sliceValue(this.#latest, source.start, source.end) : this.#ownClip(event.dataTransfer) ?? [
                plainText(event.dataTransfer)
            ], value);
            const next = replaceRange(value, caretAt(at), content);
            this.#commit(next, caretAt(at + valueLength(content)), 'input-drop', event);
        };
        // A press on a chip selects it, with the caret collapsed after it: a native range would make
        // iOS draw a highlight with handles across the line. A finger's in the focused editor selects
        // it at once, and the keyboard stays up. Any other press selects it at the click: a mouse or a
        // pen may start a drag, and a finger's first press focuses the editor. On a chip that isn't
        // selectable, the press puts the caret beside it instead (`#press`).
        const onPointerDown = (event)=>{
            this.#pressing = true;
            pressTarget = event.target;
            holdHost(event);
            this.#pressedBy = event.pointerType;
            this.#pressedChip = undefined;
            if (!this.options.editable) return;
            const pressed = this.#chipOf(event.target);
            if (!pressed) return;
            if (event.pointerType !== 'touch' || !this.#focused) {
                this.#pressedChip = pressed.chip.id;
                return;
            }
            event.preventDefault();
            this.#press(pressed, event);
        };
        const onClick = (event)=>{
            const id = this.#pressedChip;
            this.#pressedChip = undefined;
            const pressed = this.#chipOf(event.target);
            if (pressed) {
                if (pressed.chip.id === id) this.#press(pressed, event);
                return;
            }
            // Chromium puts the caret before a chip for a click past it. A double click's second click
            // selects a word, so it's left alone.
            const current = view();
            if (event.detail !== 1 || !current?.caretBesideHost()) return;
            const offset = current.offsetAtPoint(event.clientX, event.clientY);
            if (offset !== null) current.select(caretAt(offset));
        };
        const onCompositionStart = ()=>{
            this.#composing = true;
        };
        // A caret inside a chip's host moves to its edge, and the chips in the selection are marked.
        const onSelectionChange = ()=>{
            const selection = document.getSelection();
            const current = view();
            if (!current || !selection?.rangeCount || !element.contains(selection.anchorNode)) return;
            const range = current.selection();
            if (!range) return;
            if (current.inHost(selection.anchorNode) || current.inHost(selection.focusNode)) current.select(range);
            if (this.#armed && !(range.start === range.end && range.start === this.#armed.caret)) this.#armed = undefined;
            this.#selection = range;
            this.#markSelected(range);
            this.#emit();
        };
        // Focus from Tab or code restores the last caret; a pointer press places its own.
        const onFocus = ()=>{
            const restore = !this.#pressing;
            this.#pressing = false;
            this.#focused = true;
            if (restore && this.#selection) view()?.select(this.#clamp(this.#selection));
            this.#emit();
        };
        // A dropped `compositionend` can't leave the editor stuck composing.
        const onBlur = ()=>{
            this.#focused = false;
            this.#pressing = false;
            this.#endComposition();
            this.#armed = undefined;
            this.#setSelected(new Set());
            this.#emit();
        };
        const onKeyUp = ()=>{
            this.#plainPaste = false;
        };
        const attachment = new AbortController();
        const { signal } = attachment;
        element.addEventListener('drop', onDrop, {
            capture: true,
            signal
        });
        element.addEventListener('beforeinput', onBeforeInput, {
            signal
        });
        element.addEventListener('input', onInput, {
            signal
        });
        element.addEventListener('copy', onCopy, {
            signal
        });
        element.addEventListener('cut', onCut, {
            signal
        });
        element.addEventListener('paste', onPaste, {
            signal
        });
        element.addEventListener('dragstart', onDragStart, {
            signal
        });
        element.addEventListener('dragend', endDrag, {
            signal
        });
        element.addEventListener('keyup', onKeyUp, {
            signal
        });
        element.addEventListener('pointerdown', onPointerDown, {
            signal
        });
        element.addEventListener('pointerover', onPointerOver, {
            signal
        });
        element.addEventListener('pointerout', onPointerOut, {
            signal
        });
        element.addEventListener('click', onClick, {
            signal
        });
        element.addEventListener('compositionstart', onCompositionStart, {
            signal
        });
        element.addEventListener('compositionend', ()=>this.#endComposition(), {
            signal
        });
        element.addEventListener('focus', onFocus, {
            signal
        });
        element.addEventListener('blur', onBlur, {
            signal
        });
        document.addEventListener('selectionchange', onSelectionChange, {
            signal
        });
        for (const type of [
            'pointerup',
            'pointercancel'
        ]){
            document.addEventListener(type, onPointerEnd, {
                signal
            });
        }
        if (document.activeElement === element) onFocus();
        return ()=>attachment.abort();
    }
}
function insertOptionsFor(source) {
    switch(source.reason){
        case 'drop':
            return {
                reason: 'input-drop',
                event: source.event
            };
        case 'paste':
            return {
                reason: 'input-paste',
                event: source.event
            };
        case 'picker':
            return {
                event: source.event
            };
        case 'api':
            return {};
    }
}
/** Line breaks as the value has them. */ const plainText = (data)=>data?.getData('text/plain').replace(/\r\n?/g, '\n') ?? '';

export { Editor };
