import { jsx } from 'react/jsx-runtime';
import { useMemo } from 'react';
import { MarkdownEnginesContext } from './context.js';

/**
 * The engines every `CodeBlock`, `Formula` and `Diagram` inside draws with, `Markdown`'s defaults
 * included. An engine passed to a part itself comes first. The nearest provider wins: the parts of
 * an engine it leaves out show their source.
 */ function MarkdownEnginesProvider({ engines, children }) {
    const { math, diagram, highlighter } = engines;
    // By each engine, not the object: an object literal in each render renders no part again.
    const value = useMemo(()=>({
            math,
            diagram,
            highlighter
        }), [
        math,
        diagram,
        highlighter
    ]);
    return /*#__PURE__*/ jsx(MarkdownEnginesContext, {
        value: value,
        children: children
    });
}

export { MarkdownEnginesProvider };
