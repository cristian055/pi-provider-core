import type { TokenizerExtension } from 'marked';
export type MentionToken = {
    type: 'mention';
    raw: string;
    name: string;
};
export type FileReferenceToken = {
    type: 'fileReference';
    raw: string;
    place: string;
    path: string;
};
export declare const referenceRules: TokenizerExtension;
