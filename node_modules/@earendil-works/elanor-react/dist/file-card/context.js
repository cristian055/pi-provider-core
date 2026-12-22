import { use, createContext } from 'react';

const FileCardContext = /* @__PURE__ */ createContext(null);
function useFileCardContext(part) {
    const value = use(FileCardContext);
    if (value === null) throw new Error(`${part} must be inside FileCard.Root.`);
    return value;
}

export { FileCardContext, useFileCardContext };
