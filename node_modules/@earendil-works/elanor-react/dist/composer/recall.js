import { useCallback } from 'react';
import { useComposerMeta } from './context.js';

/**
 * Lets a person bring back earlier messages with ArrowUp on the prompt's first line, and go
 * forward again with ArrowDown on its last, back to their draft after the newest. Returns the
 * handler for `Composer.Prompt`'s `onKeyDown`. Pass the messages oldest first, with chips as they
 * were sent. Messages equal to the text are skipped. An edit makes the message shown the draft.
 * Throws outside `Composer.Root`.
 */ function useRecall(messages, { from = 'first-line' } = {}) {
    const { editor } = useComposerMeta('Composer.useRecall');
    return useCallback((event)=>{
        if (editor.recallKey(event.nativeEvent, messages, from)) event.preventDefault();
    }, [
        editor,
        messages,
        from
    ]);
}

export { useRecall };
