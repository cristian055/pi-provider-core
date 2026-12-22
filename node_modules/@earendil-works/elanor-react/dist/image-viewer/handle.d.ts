/** A picture the viewer shows. Add fields of your own, such as an `id`. */
export interface ImageViewerItem {
    /** The picture's URL. */
    readonly src: string;
    /** As the `img` attribute. */
    readonly srcSet?: string | undefined;
    /** As the `img` attribute. */
    readonly sizes?: string | undefined;
    /** What it shows, or an empty string when nobody described it. */
    readonly alt: string;
    /** Its width in px. Lays it out before it loads, and caps its unzoomed size. */
    readonly width: number;
    /** Its height in px. */
    readonly height: number;
    /**
     * The filename `Download` saves it as, such as `ridge.jpg`. Defaults to the end of an `http`
     * or `https` `src`'s path, else `image`. Download gives it the extension of the file's type
     * where it has another or none.
     */
    readonly filename?: string | undefined;
    /** The text it's drawn from, such as a diagram's Mermaid code: for CopySource and Download. */
    readonly source?: ImageViewerSource | undefined;
}
/** The text a picture is drawn from. */
export interface ImageViewerSource {
    readonly text: string;
    /** The filename `Download` saves it as, such as `flow.mmd`. */
    readonly filename: string;
}
/** All the pictures to step through, and the index of the first one shown. */
export interface ImageViewerPayload<Item extends ImageViewerItem = ImageViewerItem> {
    readonly pictures: readonly Item[];
    readonly index: number;
}
/** Connects Triggers and your code to one `ImageViewer.Root`. From `ImageViewer.createHandle()`. */
export interface ImageViewerHandle<Item extends ImageViewerItem = ImageViewerItem> {
    /**
     * Opens the viewer on `payload.index`, clamped to the pictures; does nothing with no pictures
     * or no mounted Root. `origin` is the element that opened it: the picture grows from it if
     * it's on screen, whatever it shows, and focus returns to it unless the current picture's
     * Trigger is in the page.
     */
    readonly open: (payload: ImageViewerPayload<Item>, origin?: Element | null) => void;
    /** Closes the viewer. */
    readonly close: () => void;
    /** Whether the viewer is open. */
    readonly isOpen: boolean;
}
export type OpenReason = 'trigger-press' | 'imperative-action';
export interface RootLink {
    readonly open: (payload: ImageViewerPayload, origin: Element | null, reason: OpenReason, event: Event | undefined) => void;
    readonly close: () => void;
    readonly isOpen: boolean;
}
/** Private to the parts: not on the public handle type. */
interface HandleState {
    /**
     * Keyed by picture, so a slice of the pictures or a re-render still finds the thumbnail; weak,
     * so a picture that's gone frees its entry.
     */
    readonly thumbnails: WeakMap<ImageViewerItem, Element>;
    root: RootLink | undefined;
}
export declare function stateOf(handle: ImageViewerHandle<never>): HandleState;
/** The cleanup unwires only this Root, not one that connected after it. */
export declare function connect(handle: ImageViewerHandle<never>, root: RootLink): () => void;
/**
 * A handle for one `ImageViewer.Root` and any number of Triggers, such as one per conversation.
 * Triggers subscribe to nothing, so opening re-renders only the viewer.
 */
export declare function createHandle<Item extends ImageViewerItem = ImageViewerItem>(): ImageViewerHandle<Item>;
export {};
