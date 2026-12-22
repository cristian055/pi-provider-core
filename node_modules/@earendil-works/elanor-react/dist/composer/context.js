import { useRef, useSyncExternalStore, use, createContext } from 'react';
import { createStore } from './store.js';

const samePopup = (a, b)=>a === b || a !== null && b !== null && a.controls === b.controls && a.active === b.active;
const createPromptPopupStore = ()=>createStore(null, samePopup);
const ComposerMetaContext = /* @__PURE__ */ createContext(null);
const ComposerStateContext = /* @__PURE__ */ createContext(null);
const ComposerSettingsContext = /* @__PURE__ */ createContext(null);
/** The value as `toText` gives it, which a form submits. Changes with every edit. */ const ComposerTextContext = /* @__PURE__ */ createContext(null);
function required(value, part) {
    if (value === null) throw new Error(`${part} must be inside Composer.Root.`);
    return value;
}
const useComposerMeta = (part)=>required(use(ComposerMetaContext), part);
const useComposerState = (part)=>required(use(ComposerStateContext), part);
const useComposerSettings = (part)=>required(use(ComposerSettingsContext), part);
const useComposerText = (part)=>required(use(ComposerTextContext), part);
/**
 * The composer's actions, such as `insert` and `focus`. The same object for the composer's
 * lifetime, so reading it never renders again. Throws outside `Composer.Root`.
 */ function useActions() {
    // SAFETY: a context can't carry Root's chip type. The caller names the type Root has, as with
    // `ComposerValue<T>`.
    return useComposerMeta('Composer.useActions').actions;
}
/**
 * Whether the prompt is empty, disabled or read-only. Renders again only when one of these
 * changes. Throws outside `Composer.Root`.
 */ function useStatus() {
    return useComposerState('Composer.useStatus');
}
/**
 * What `selector` picks from the value, rendering again only when that changes by `isEqual`
 * (`Object.is` by default); an equal result keeps the previous reference. `selector` runs on every
 * edit: keep it cheap. Type `selector`'s parameter to name your chip type; with type arguments,
 * name both, as `useValue<MyChip, boolean>`. Throws outside `Composer.Root`.
 */ function useValue(selector, isEqual = Object.is) {
    const { editor } = useComposerMeta('Composer.useValue');
    const last = useRef(undefined);
    // React reads the snapshot several times per value; the selector runs once per value or
    // selector.
    const getSnapshot = ()=>{
        const value = editor.getValue();
        const previous = last.current;
        if (previous?.value === value && previous.selector === selector) return previous.selected;
        // SAFETY: as in `useActions`, the caller names Root's chip type.
        const selected = selector(value);
        const kept = previous && isEqual(previous.selected, selected) ? previous.selected : selected;
        last.current = {
            value,
            selector,
            selected: kept
        };
        return kept;
    };
    return useSyncExternalStore(editor.subscribeValue, getSnapshot, getSnapshot);
}

export { ComposerMetaContext, ComposerSettingsContext, ComposerStateContext, ComposerTextContext, createPromptPopupStore, useActions, useComposerMeta, useComposerSettings, useComposerState, useComposerText, useStatus, useValue };
