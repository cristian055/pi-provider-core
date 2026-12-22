import { createContext, use } from 'react';

const MarkdownBlocksContext = /* @__PURE__ */ createContext(null);
const MarkdownTasksContext = /* @__PURE__ */ createContext(null);
const MarkdownPicturesContext = /* @__PURE__ */ createContext(null);
// No provider is a supported setup: no engines, so each part shows its source.
const MarkdownEnginesContext = /* @__PURE__ */ createContext({});
const MarkdownBlockOpenContext = /* @__PURE__ */ createContext(false);
function required(value, part) {
    if (value === null) throw new Error(`${part} must be inside MarkdownRoot.`);
    return value;
}
const useMarkdownBlocksContext = (part)=>required(use(MarkdownBlocksContext), part);
const useMarkdownTasks = (part)=>required(use(MarkdownTasksContext), part);
const useMarkdownPictures = (part)=>required(use(MarkdownPicturesContext), part);

export { MarkdownBlockOpenContext, MarkdownBlocksContext, MarkdownEnginesContext, MarkdownPicturesContext, MarkdownTasksContext, useMarkdownBlocksContext, useMarkdownPictures, useMarkdownTasks };
