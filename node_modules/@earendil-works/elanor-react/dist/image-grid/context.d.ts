/** Whether an Item's picture is loading, loaded or failed. */
export type ImageGridStatus = 'loading' | 'loaded' | 'error';
/** The Item's `useState` setter, which never changes. The Image passes `undefined` when it unmounts. */
export type ImageGridSetStatus = (status: ImageGridStatus | undefined) => void;
export declare const ImageGridItemContext: import("react").Context<ImageGridSetStatus | null>;
export declare function useImageGridItemContext(part: string): ImageGridSetStatus;
