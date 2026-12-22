import { jsxs, jsx } from 'react/jsx-runtime';
import { useState, useEffect } from 'react';

/** Renders highlighted lines inside a `CodeSnippet`, on the server or in the browser. */ function HighlightedCode({ lines }) {
    return lines.map((line, index)=>// Lines never reorder, so their position is a stable key.
        /*#__PURE__*/ jsxs("span", {
            children: [
                line.map((token, tokenIndex)=>/*#__PURE__*/ jsx("span", {
                        style: {
                            color: token.color
                        },
                        children: token.content
                    }, tokenIndex)),
                index < lines.length - 1 ? '\n' : null
            ]
        }, index));
}
/**
 * Highlights code after the component mounts. Returns undefined until the lines are ready, on the
 * server, and for code the highlighter can't highlight; show the plain code then. Failures are
 * reported, and the code stays plain.
 */ function useHighlightedCode(code, language, highlighter) {
    const [highlighted, setHighlighted] = useState();
    useEffect(()=>{
        // An earlier request that resolves late must not replace the lines of the current code.
        let current = true;
        highlighter(code, language).then((lines)=>{
            if (current) {
                setHighlighted({
                    code,
                    language,
                    lines
                });
            }
        }, reportError);
        return ()=>{
            current = false;
        };
    }, [
        code,
        language,
        highlighter
    ]);
    // Lines of the previous code would show the wrong text while the new code highlights.
    return highlighted?.code === code && highlighted.language === language ? highlighted.lines ?? undefined : undefined;
}

export { HighlightedCode, useHighlightedCode };
