type Click = Pick<MouseEvent, 'button' | 'altKey' | 'ctrlKey' | 'metaKey' | 'shiftKey'>;
/** A primary click without modifiers. Modified clicks open a link elsewhere, such as in a new tab. */
export declare function isPlainClick(event: Click): boolean;
export {};
