import { jsxs, Fragment, jsx } from 'react/jsx-runtime';
import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { useRef, useLayoutEffect, useEffect } from 'react';
import '../scroll-area/index.js';
import { useRegisterFieldControl } from '@base-ui/react/internals/field-register-control';
import { useFieldRootContext } from '@base-ui/react/internals/field-root-context';
import { useFormContext } from '@base-ui/react/internals/form-context';
import { useLabelableContext, useLabelableId } from '@base-ui/react/internals/labelable-provider';
import { useValueChanged } from '@base-ui/react/internals/useValueChanged';
import { fieldValidityMapping } from '../utils/field-validity.js';
import { useStableRef, useMergedRef } from '../utils/refs.js';
import { useComposerMeta, useComposerSettings, useComposerState, useComposerText } from './context.js';
import { useStoreSelector } from './store.js';
import styles from './composer.module.css.js';
import { ScrollAreaRoot, ScrollAreaViewport, ScrollAreaContent, ScrollAreaScrollbar, ScrollAreaThumb } from '../scroll-area/scroll-area.js';

const keep = ()=>{};
/** A whole number of lines, at least one; anything else falls back to one. */ const scrollStyle = (maxRows)=>({
        '--composer-prompt-max-rows': Math.max(1, Math.floor(maxRows) || 1)
    });
/**
 * The text of the message, with chips in it. Grows from one line to `maxRows`, at most 40% of the
 * viewport, then scrolls. Name it with `aria-label` or a `Field.Label`. Its `onKeyDown` runs before
 * the composer's keys; call `preventDefault()` to handle a key yourself. Inside a `Field.Root` it
 * is the field's control, through a hidden form value that a form submits and validates. `render`,
 * `className` and `ref` go to the editable element, which renders `data-empty`, `data-disabled`,
 * `data-readonly` and the field's states. While `Composer.Suggestions` is mounted and the prompt
 * is editable, it has `aria-haspopup="listbox"`, and while the popup shows, `aria-controls` and
 * `data-popup-open`.
 */ function ComposerPrompt({ ref, render, id: idProp, placeholder, maxRows = 10, ...props }) {
    const meta = useComposerMeta('Composer.Prompt');
    const { required } = useComposerSettings('Composer.Prompt');
    const { empty, disabled, readOnly } = useComposerState('Composer.Prompt');
    const field = useFieldRootContext();
    const { labelId, getDescriptionProps } = useLabelableContext();
    const id = useLabelableId({
        id: idProp
    });
    const control = useRef(null);
    // A new ref, such as an inline callback, would otherwise bind the editor again: its chips'
    // content would mount anew and a composition in progress would be lost.
    const forwarded = useStableRef(ref);
    const popup = useStoreSelector(meta.popup, (state)=>state);
    const editable = !disabled && !readOnly;
    // Suggestions never open in a prompt that isn't editable, so it announces no popup.
    const suggests = editable && popup !== null;
    const popupProps = {
        'aria-haspopup': suggests ? 'listbox' : undefined,
        'aria-autocomplete': suggests ? 'list' : undefined,
        'aria-controls': popup?.controls,
        'aria-activedescendant': popup?.active,
        'data-popup-open': popup?.controls === undefined ? undefined : ''
    };
    const { valid, touched, dirty, filled, focused } = field.state;
    const element = useRender({
        defaultTagName: 'div',
        render,
        ref: [
            forwarded,
            meta.editor.bind,
            control
        ],
        state: {
            empty,
            disabled,
            readOnly,
            valid,
            touched,
            dirty,
            filled,
            focused
        },
        stateAttributesMapping: fieldValidityMapping,
        props: mergeProps(getDescriptionProps({}), popupProps, {
            id,
            className: styles.prompt,
            role: 'textbox',
            'aria-multiline': true,
            'aria-labelledby': labelId,
            'aria-placeholder': placeholder,
            'aria-disabled': disabled || undefined,
            'aria-readonly': readOnly || undefined,
            'aria-required': required || undefined,
            'aria-invalid': valid === false || undefined,
            // Read-only, it isn't editable, so a phone raises no keyboard; it can still be focused
            // and copied.
            contentEditable: editable,
            tabIndex: readOnly && !disabled ? 0 : undefined,
            suppressContentEditableWarning: true,
            spellCheck: true,
            // Page translation rewrites the text in `<font>` elements, which the value would take in.
            translate: 'no',
            onFocus: ()=>field.setFocused(true),
            onBlur: ()=>{
                field.setTouched(true);
                field.setFocused(false);
                if (field.validationMode === 'onBlur') {
                    void field.validation.commit(meta.formValue.current?.value ?? '');
                }
            },
            onKeyDown: (event)=>meta.editor.handleKeyDown(event.nativeEvent)
        }, props)
    });
    return /*#__PURE__*/ jsxs(Fragment, {
        children: [
            /*#__PURE__*/ jsxs(ScrollAreaRoot, {
                className: styles.scroll,
                style: scrollStyle(maxRows),
                children: [
                    /*#__PURE__*/ jsx(ScrollAreaViewport, {
                        tabIndex: -1,
                        children: /*#__PURE__*/ jsx(ScrollAreaContent, {
                            className: styles.scrollContent,
                            style: {
                                minWidth: 0
                            },
                            children: element
                        })
                    }),
                    /*#__PURE__*/ jsx(ScrollAreaScrollbar, {
                        visibility: "always",
                        children: /*#__PURE__*/ jsx(ScrollAreaThumb, {})
                    })
                ]
            }),
            /*#__PURE__*/ jsx(FormValue, {
                control: control,
                id: id
            })
        ]
    });
}
/**
 * What a form submits and validates: the value as `toText` gives it, in a hidden `<textarea>`,
 * which keeps its line breaks. The one part of the prompt that renders on every edit. A form that
 * wants it filled in focuses the text.
 */ function FormValue({ control, id }) {
    const meta = useComposerMeta('Composer.Prompt');
    const text = useComposerText('Composer.Prompt');
    const { disabled, readOnly, name, required, form } = useComposerSettings('Composer.Prompt');
    const field = useFieldRootContext();
    const { clearErrors } = useFormContext();
    const fieldName = field.name ?? name;
    const ref = useMergedRef(meta.formValue, field.validation.inputRef);
    // A form reset isn't validated, as a native input's isn't: after a submit, an empty reset would
    // show the required error at once.
    const resetText = useRef(undefined);
    useRegisterFieldControl(control, id, text, ()=>text, !disabled, name);
    const { setFilled } = field;
    useLayoutEffect(()=>setFilled(text !== ''), [
        setFilled,
        text
    ]);
    useValueChanged(text, ()=>{
        clearErrors(fieldName);
        field.setDirty(text !== (field.validityData.initialValue ?? ''));
        field.validation.change(text, text === resetText.current);
        resetText.current = undefined;
    });
    useEffect(()=>{
        const owner = meta.formValue.current?.form;
        if (!owner) return;
        const reset = (event)=>{
            resetText.current = meta.reset(event);
        };
        owner.addEventListener('reset', reset);
        return ()=>owner.removeEventListener('reset', reset);
    }, [
        meta,
        form
    ]);
    return /*#__PURE__*/ jsx("textarea", {
        ...field.validation.getValidationProps(disabled, {
            onFocus: ()=>meta.actions.focus({
                    at: 'caret'
                })
        }),
        ref: ref,
        className: styles.formValue,
        name: fieldName,
        form: form,
        required: required,
        disabled: disabled,
        // Read-only, it isn't validated, as native read-only fields aren't.
        readOnly: readOnly,
        value: text,
        onChange: keep,
        tabIndex: -1,
        "aria-hidden": true
    });
}

export { ComposerPrompt };
