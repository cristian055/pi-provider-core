import type { ImgHTMLAttributes, Ref } from 'react';
export interface ImageProps extends ImgHTMLAttributes<HTMLImageElement> {
    readonly ref?: Ref<HTMLImageElement> | undefined;
    /** Describe the image, or pass an empty string when it is decorative. */
    readonly alt: string;
}
/**
 * A centered image that scales down to fit its container and keeps its aspect ratio. It decodes
 * off the main thread unless `decoding` says otherwise.
 */
export declare function Image({ ref, alt, className, decoding, ...props }: ImageProps): import("react").JSX.Element;
