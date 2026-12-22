import { type MarkedExtension } from 'marked';
export declare const cjk: RegExp;
export declare const cjkPunctuation: RegExp;
export declare const cjkAutolinks: MarkedExtension;
/**
 * Emphasis next to CJK punctuation (`**重要。**然后`), as marked-cjk-friendly reads it, within
 * `maxEmphasisLength` characters.
 */
export declare const cjkEmphasis: MarkedExtension;
