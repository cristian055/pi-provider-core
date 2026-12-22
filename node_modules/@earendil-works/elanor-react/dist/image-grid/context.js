import { use, createContext } from 'react';

const ImageGridItemContext = /* @__PURE__ */ createContext(null);
function useImageGridItemContext(part) {
    const value = use(ImageGridItemContext);
    if (value === null) throw new Error(`${part} must be inside ImageGrid.Item.`);
    return value;
}

export { ImageGridItemContext, useImageGridItemContext };
