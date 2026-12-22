/** The attribute that marks an element whose style is kept aside: the style's index. */
export declare const styleMark = "data-markdown-style";
/** Markup with its `style` attributes marked, and the styles, by their marks. */
export interface StylesAside {
    readonly markup: string;
    readonly styles: readonly string[];
}
/**
 * `html` with each start tag's `style` attribute in its own place as a mark, and the styles, as the
 * page would read them. Reads start tags as HTML does, and leaves text, comments and the content of
 * elements such as `textarea` as they are. `null` for HTML with an attribute that is a mark, which
 * could name a style for another element: only these name a style.
 */
export declare function stylesAside(html: string): StylesAside | null;
