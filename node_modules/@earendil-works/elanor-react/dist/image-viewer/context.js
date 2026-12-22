import { createContext, use } from 'react';

const ImageViewerContext = /* @__PURE__ */ createContext(null);
function useImageViewerContext(part) {
    const value = use(ImageViewerContext);
    if (value === null) throw new Error(`${part} must be inside ImageViewer.Root.`);
    return value;
}
const ImageViewerPopupContext = /* @__PURE__ */ createContext(null);
function useImageViewerPopupContext(part) {
    const value = use(ImageViewerPopupContext);
    if (value === null) throw new Error(`${part} must be inside ImageViewer.Popup.`);
    return value;
}
const ImageViewerZoomContext = /* @__PURE__ */ createContext(null);

export { ImageViewerContext, ImageViewerPopupContext, ImageViewerZoomContext, useImageViewerContext, useImageViewerPopupContext };
