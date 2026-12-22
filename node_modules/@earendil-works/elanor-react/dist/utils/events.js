/** A primary click without modifiers. Modified clicks open a link elsewhere, such as in a new tab. */ function isPlainClick(event) {
    return event.button === 0 && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;
}

export { isPlainClick };
