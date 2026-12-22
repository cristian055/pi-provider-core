import { jsx, jsxs } from 'react/jsx-runtime';
import { use, useState, useRef, useLayoutEffect, useImperativeHandle, useMemo, useSyncExternalStore, memo } from 'react';
import { createPortal } from 'react-dom';
import { ChipHostContext } from '../chip/chip-host-context.js';
import { ChipRoot, ChipLabel } from '../chip/chip.js';
import '@base-ui/react/internals/field-register-control';
import { useFieldRootContext } from '@base-ui/react/internals/field-root-context';
import '@base-ui/react/internals/form-context';
import '@base-ui/react/internals/labelable-provider';
import '@base-ui/react/internals/useValueChanged';
import { DisabledContext } from '../utils/disabled-context.js';
import { ComposerMetaContext, ComposerStateContext, ComposerSettingsContext, ComposerTextContext, createPromptPopupStore } from './context.js';
import { Editor } from './editor/editor.js';
import { valueLength } from './editor/model.js';

const NO_VALUE = [];
/** How soon (ms) after Submit or Stop let go of the focus the other takes it up. */ const HAND_OFF_MS = 500;
const noDescription = ()=>'';
/**
 * Holds the prompt's value, its undo history and its settings for the parts inside it. Renders no
 * element: the parts and the hooks work anywhere inside it, also outside `Composer.Panel` and in
 * portals.
 */ function ComposerRoot({ value: valueProp, defaultValue = NO_VALUE, onValueChange, toText, renderChip, chipDeletion = 'whole', chipSelectable = true, chipDraggable = true, getChipDescription = noDescription, getChipRemovedMessage, getChipSelectedMessage, historyKey = '', onSubmit, submitShortcut = 'enter', onAttach, getPastedValue, disabled: disabledProp = false, readOnly = false, name, required = false, form, actionsRef, children }) {
    const field = useFieldRootContext();
    const disabled = use(DisabledContext) || Boolean(field.disabled) || disabledProp;
    const controlled = valueProp !== undefined;
    const [own, setOwn] = useState(defaultValue);
    const value = valueProp ?? own;
    // The editor shows the controlling component's value after every render, so every edit must
    // render, also one that component doesn't take: only then does its value replace it.
    const [, setEdits] = useState(0);
    const options = {
        onChange: (next, details)=>{
            onValueChange?.(next, details);
            if (!details.isCanceled && !controlled) setOwn(next);
            setEdits((count)=>count + 1);
        },
        toText,
        chipDeletion,
        chipSelectable,
        chipDraggable,
        getChipDescription,
        onSubmit,
        submitShortcut,
        // Enter checks the form's constraints as its Submit button does, keeping its key event for
        // `onSubmit`.
        // Without `onSubmit`, `requestSubmit` validates once more and finds nothing new.
        reportValidity: ()=>{
            const form = meta.formValue.current?.form;
            return !form || form.noValidate || form.reportValidity();
        },
        editable: !disabled && !readOnly,
        onAttach,
        getPastedValue,
        getChipRemovedMessage,
        getChipSelectedMessage
    };
    const latest = useRef({
        options,
        defaultValue
    });
    const [{ editor, meta }] = useState(()=>{
        let handedOffAt = Number.NEGATIVE_INFINITY;
        let suggestions = null;
        const created = new Editor(options, value, historyKey);
        const context = {
            editor: created,
            actions: created.actions,
            formValue: {
                current: null
            },
            // The form reads the textarea before React renders the commit.
            fillFormValue: ()=>{
                created.takeComposed();
                const input = context.formValue.current;
                if (input) input.value = latest.current.options.toText(created.getValue());
            },
            pick: (files, event)=>created.pick(files, event),
            takesSubmit: ()=>latest.current.options.onSubmit !== undefined,
            reset: (event)=>{
                const { defaultValue: value, options } = latest.current;
                return created.reset(value, event) ? options.toText(value) : undefined;
            },
            handOff: (element)=>{
                if (!element) return undefined;
                if (performance.now() - handedOffAt < HAND_OFF_MS) {
                    handedOffAt = Number.NEGATIVE_INFINITY;
                    element.focus();
                }
                return ()=>{
                    if (element.ownerDocument.activeElement === element) handedOffAt = performance.now();
                };
            },
            popup: createPromptPopupStore(),
            claimSuggestions: (owner)=>{
                if (suggestions !== null && suggestions !== owner) throw new Error('A Composer.Root takes one Composer.Suggestions. For several triggers, use one Composer.useSuggestionMatch(triggers) with all your triggers, such as @ and /, and branch on match.character.');
                suggestions = owner;
                return ()=>{
                    if (suggestions === owner) suggestions = null;
                };
            }
        };
        return {
            editor: created,
            meta: context
        };
    });
    // Events read the props of the last render; the editor shows the value of every render.
    useLayoutEffect(()=>{
        latest.current = {
            options,
            defaultValue
        };
        const { onSubmit: submit } = options;
        const owner = ()=>meta.formValue.current?.form;
        editor.setOptions({
            ...options,
            // Without `onSubmit`, the shortcut and `submit()` submit the form the prompt belongs to,
            // found when submitting: the prompt may mount later, or its `form` change. Outside a form
            // there is nothing to submit, and the shortcut adds a line.
            get onSubmit () {
                const form = owner();
                return submit ?? (form ? ()=>{
                    meta.fillFormValue();
                    form.requestSubmit();
                } : undefined);
            }
        });
        editor.show(value, historyKey);
    });
    useImperativeHandle(actionsRef, ()=>editor.actions, [
        editor
    ]);
    const empty = valueLength(value) === 0;
    const state = useMemo(()=>({
            empty,
            disabled,
            readOnly
        }), [
        empty,
        disabled,
        readOnly
    ]);
    const settings = useMemo(()=>({
            disabled,
            readOnly,
            name,
            required,
            form
        }), [
        disabled,
        readOnly,
        name,
        required,
        form
    ]);
    const text = toText(value);
    const hosts = useSyncExternalStore(editor.subscribeHosts, editor.hosts, editor.hosts);
    useLayoutEffect(()=>editor.hostsRendered(hosts), [
        editor,
        hosts
    ]);
    return /*#__PURE__*/ jsx(ComposerMetaContext, {
        value: meta,
        children: /*#__PURE__*/ jsx(ComposerStateContext, {
            value: state,
            children: /*#__PURE__*/ jsx(ComposerSettingsContext, {
                value: settings,
                children: /*#__PURE__*/ jsxs(ComposerTextContext, {
                    value: text,
                    children: [
                        children,
                        hosts.map(({ chip, content })=>/*#__PURE__*/ createPortal(/*#__PURE__*/ jsx(ChipHost, {
                                chip: chip,
                                renderChip: renderChip,
                                editor: editor
                            }), content, chip.id))
                    ]
                })
            })
        })
    });
}
/**
 * One chip's content in its host in the prompt. Memoized, so an edit elsewhere in the text doesn't
 * render the chips again.
 */ function ChipHostView({ chip, renderChip, editor }) {
    const selected = useSyncExternalStore(editor.subscribe, ()=>editor.isChipSelected(chip.id), ()=>false);
    const host = useMemo(()=>({
            selected
        }), [
        selected
    ]);
    return /*#__PURE__*/ jsx(ChipHostContext, {
        value: host,
        children: renderChip ? renderChip(chip) : /*#__PURE__*/ jsx(ChipRoot, {
            variant: "soft",
            density: "compact",
            children: /*#__PURE__*/ jsx(ChipLabel, {
                children: chip.label
            })
        })
    });
}
// SAFETY: `memo` drops a component's type parameters; the props are `ChipHostView`'s.
const ChipHost = /*#__PURE__*/ memo(ChipHostView);

export { ComposerRoot };
