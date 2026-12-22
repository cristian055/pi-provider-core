import { jsx, jsxs } from 'react/jsx-runtime';
import { Fragment, memo } from 'react';
import { isHeading, headingDepths, blockAlign, tableAlign } from '../core/html.js';
import { plainText } from '../core/parse.js';
import { textWidth } from '../core/text-width.js';
import { MarkdownElement } from './defaults.js';
import styles from './markdown.module.css.js';

/** How a node's child renders: only its last child can still grow, or hold the tail after it. */ function child(rendering, last) {
    return last || rendering.complete && !rendering.hold ? rendering : {
        ...rendering,
        complete: true,
        hold: false
    };
}
/**
 * Where the open rest's held tail starts: after what shows, inside the innermost last block, so a
 * reveal can place what stands for the text still to come.
 */ const holdMarker = /*#__PURE__*/ jsx("span", {
    "data-reveal": "hold"
}, "hold");
const isSpace = (node)=>node.type === 'break' || node.type === 'text' && node.value.trim() === '';
/**
 * The index after the run of pictures that starts at `start`: pictures with nothing but spaces
 * and line breaks between them. A run ends at its last picture.
 */ function runEnd(nodes, start) {
    let end = start + 1;
    for(let index = end; index < nodes.length; index++){
        const node = nodes[index];
        if (node?.type === 'image') end = index + 1;
        else if (node === undefined || !isSpace(node)) break;
    }
    return end;
}
const imageProps = ({ src, alt, title, width, height, sources }, inLink)=>({
        src,
        alt,
        title,
        width,
        height,
        sources,
        inLink
    });
/** A run of pictures, a space between each two, as between words. */ function renderImages(nodes, rendering, key) {
    const { images: Images, image: Image } = rendering.components;
    const pictures = nodes.filter((node)=>node.type === 'image');
    return /*#__PURE__*/ jsx(Images, {
        children: pictures.map((picture, index)=>[
                index === 0 ? null : ' ',
                /*#__PURE__*/ jsx(Image, {
                    ...imageProps(picture, false)
                }, index)
            ])
    }, key);
}
function renderInline(nodes, rendering) {
    const rendered = [];
    let index = 0;
    while(index < nodes.length){
        const node = nodes[index];
        if (node === undefined) break;
        if (node.type !== 'image') {
            rendered.push(renderInlineNode(node, rendering, index));
            index++;
        } else if (rendering.inLink) {
            const Image = rendering.components.image;
            rendered.push(/*#__PURE__*/ jsx(Image, {
                ...imageProps(node, true)
            }, index));
            index++;
        } else {
            const end = runEnd(nodes, index);
            rendered.push(renderImages(nodes.slice(index, end), rendering, index));
            index = end;
        }
    }
    return rendered;
}
function renderInlineNode(node, rendering, key) {
    switch(node.type){
        case 'text':
            return node.value;
        case 'break':
        case 'math':
            return renderLeaf(node, rendering, key);
        case 'inlineCode':
            {
                const InlineCode = rendering.components.inlineCode;
                return /*#__PURE__*/ jsx(InlineCode, {
                    code: node.code
                }, key);
            }
        case 'link':
            {
                if (rendering.inLink) return /*#__PURE__*/ jsx(Fragment, {
                    children: renderInline(node.children, rendering)
                }, key);
                const Link = rendering.components.link;
                return /*#__PURE__*/ jsx(Link, {
                    target: node.target,
                    title: node.title,
                    children: renderInline(node.children, {
                        ...rendering,
                        inLink: true
                    })
                }, key);
            }
        case 'mention':
            {
                const Mention = rendering.components.mention;
                return /*#__PURE__*/ jsx(Mention, {
                    name: node.name
                }, key);
            }
        case 'fileReference':
            {
                const FileReference = rendering.components.fileReference;
                return /*#__PURE__*/ jsx(FileReference, {
                    place: node.place,
                    path: node.path
                }, key);
            }
        case 'element':
            {
                if (node.name === 'a' && rendering.inLink) return /*#__PURE__*/ jsx(Fragment, {
                    children: renderInline(node.children, rendering)
                }, key);
                const inLink = rendering.inLink || node.name === 'a';
                const content = renderInline(node.children, {
                    ...rendering,
                    inLink
                });
                return renderElement(node, content.length === 0 ? undefined : content, rendering, key);
            }
        default:
            {
                const Component = rendering.components[node.type];
                return /*#__PURE__*/ jsx(Component, {
                    children: renderInline(node.children, rendering)
                }, key);
            }
    }
}
/** A last word up to this long isn't left alone on a line, when it and the word before are up to `pairLength`. */ const lastWordLength = 12;
const pairLength = 24;
const isWhitespace = (text, index)=>/\s/.test(text[index] ?? '');
/**
 * `text`, which ends a paragraph, with its last two words in an element that keeps them on one
 * line, so the last word never stands alone. Not with a no-break space: a copy stays as written.
 * Longer words fill a line well enough, and held together might not fit a narrow column.
 */ function lastWordsTogether(text) {
    let start = text.length;
    while(start > 0 && !isWhitespace(text, start - 1))start--;
    const last = text.length - start;
    while(start > 0 && isWhitespace(text, start - 1))start--;
    const gap = start;
    while(start > 0 && !isWhitespace(text, start - 1))start--;
    if (last === 0 || last > lastWordLength || gap === start || start === 0) return text;
    if (text.length - start > pairLength) return text;
    return [
        text.slice(0, start),
        /*#__PURE__*/ jsx("span", {
            className: styles.together,
            children: text.slice(start)
        }, "together")
    ];
}
/**
 * A complete paragraph that ends in text keeps its last two words together; one that ends in
 * code, a link, a formula or another element doesn't. In a tight list item, it's its text alone,
 * but a raw `<p align>`'s, whose paragraph aligns it.
 */ function renderParagraph({ children: nodes, align }, rendering, key) {
    const content = renderInline(nodes, rendering);
    const last = nodes.at(-1);
    if (rendering.complete && last?.type === 'text') {
        content[content.length - 1] = lastWordsTogether(last.value);
    }
    if (rendering.hold) content.push(holdMarker);
    if (rendering.tight && align === undefined) return content;
    const Paragraph = rendering.components.paragraph;
    return /*#__PURE__*/ jsx(Paragraph, {
        align: align,
        children: content
    }, key);
}
function renderRow(row, { head, widths }, rendering, key) {
    const { tableRow: Row, tableCell: Cell } = rendering.components;
    const last = row.children.length - 1;
    return /*#__PURE__*/ jsx(Row, {
        head: head,
        children: row.children.map((cell, index)=>/*#__PURE__*/ jsxs(Cell, {
                head: head,
                align: cell.align,
                column: index,
                columnWidth: widths[index] ?? 0,
                children: [
                    renderInline(cell.children, rendering),
                    rendering.hold && index === last ? holdMarker : null
                ]
            }, index))
    }, key);
}
/**
 * A table's body row, rendered again only when it or how it renders changes: a long table's
 * complete rows keep their nodes, and its column widths, from update to update.
 */ const BodyRow = /*#__PURE__*/ memo(function BodyRow({ row, widths, ...rendering }) {
    return renderRow(row, {
        head: false,
        widths
    }, rendering, 0);
});
function renderTable(node, rendering, key) {
    const Table = rendering.components.table;
    const last = node.body.length - 1;
    const widths = node.columnWidths;
    return /*#__PURE__*/ jsx(Table, {
        head: renderRow(node.head, {
            head: true,
            widths
        }, child(rendering, last < 0), 0),
        body: node.body.map((row, index)=>/*#__PURE__*/ jsx(BodyRow, {
                row: row,
                widths: widths,
                ...child(rendering, index === last)
            }, index))
    }, key);
}
/** A list item's blocks, or the hold marker in an item that has none yet. */ function renderListItem(item, rendering, key) {
    const ListItem = rendering.components.listItem;
    const content = item.children.length === 0 && rendering.hold ? holdMarker : renderBlocks(item.children, rendering);
    return /*#__PURE__*/ jsx(ListItem, {
        task: item.task,
        children: content
    }, key);
}
const Item = /*#__PURE__*/ memo(function Item({ item, ...rendering }) {
    return renderListItem(item, rendering, 0);
});
function renderList(node, rendering, key) {
    const List = rendering.components.list;
    const last = node.children.length - 1;
    const items = node.children.map((item, index)=>/*#__PURE__*/ jsx(Item, {
            item: item,
            ...child(rendering, index === last),
            tight: !node.loose
        }, index));
    return node.ordered ? /*#__PURE__*/ jsx(List, {
        ordered: true,
        loose: node.loose,
        start: node.start,
        children: items
    }, key) : /*#__PURE__*/ jsx(List, {
        ordered: false,
        loose: node.loose,
        children: items
    }, key);
}
function renderBlock(node, rendering, key) {
    switch(node.type){
        case 'paragraph':
            return renderParagraph(node, rendering, key);
        case 'heading':
            {
                const Heading = rendering.components.heading;
                return /*#__PURE__*/ jsxs(Heading, {
                    depth: node.depth,
                    align: node.align,
                    children: [
                        renderInline(node.children, rendering),
                        rendering.hold ? holdMarker : null
                    ]
                }, key);
            }
        case 'blockquote':
            {
                const Blockquote = rendering.components.blockquote;
                const content = node.children.length === 0 && rendering.hold ? holdMarker : renderBlocks(node.children, {
                    ...rendering,
                    tight: false
                });
                return /*#__PURE__*/ jsx(Blockquote, {
                    children: content
                }, key);
            }
        case 'list':
            return renderList(node, rendering, key);
        case 'table':
            return renderTable(node, rendering, key);
        case 'element':
            return renderBlockElement(node, rendering, key);
        default:
            return [
                renderLeaf(node, rendering, key),
                rendering.hold ? holdMarker : null
            ];
    }
}
function renderLeaf(node, rendering, key) {
    switch(node.type){
        case 'thematicBreak':
            {
                const ThematicBreak = rendering.components.thematicBreak;
                return /*#__PURE__*/ jsx(ThematicBreak, {}, key);
            }
        case 'break':
            {
                const Break = rendering.components.break;
                return /*#__PURE__*/ jsx(Break, {}, key);
            }
        case 'codeBlock':
            {
                const CodeBlock = rendering.components.codeBlock;
                return /*#__PURE__*/ jsx(CodeBlock, {
                    code: node.code,
                    language: node.language,
                    open: node.open
                }, key);
            }
        case 'math':
            {
                const Formula = rendering.components.math;
                return /*#__PURE__*/ jsx(Formula, {
                    tex: node.tex,
                    layout: node.layout
                }, key);
            }
        case 'diagram':
            {
                const Diagram = rendering.components.diagram;
                return /*#__PURE__*/ jsx(Diagram, {
                    source: node.source
                }, key);
            }
    }
}
function renderElement({ name, attributes }, children, rendering, key) {
    const { elements } = rendering.components;
    const Element = (Object.hasOwn(elements, name) ? elements[name] : undefined) ?? MarkdownElement;
    return /*#__PURE__*/ jsx(Element, {
        name: name,
        attributes: attributes,
        children: children
    }, key);
}
const isElement = (part)=>part.type === 'element';
const elementsOf = (parts, names)=>parts.filter((part)=>isElement(part) && names.includes(part.name));
/**
 * An element's parts: its blocks and elements, and its runs of inline content, the hold marker after
 * the one that ends them.
 */ function renderParts(parts, rendering) {
    const inside = {
        ...rendering,
        tight: false
    };
    const last = parts.length - 1;
    const content = parts.map((part, index)=>{
        const partRendering = child(inside, index === last);
        if (part.type !== 'phrasing') return /*#__PURE__*/ jsx(Block, {
            node: part,
            ...partRendering
        }, index);
        return /*#__PURE__*/ jsxs(Fragment, {
            children: [
                renderInline(part.children, partRendering),
                partRendering.hold ? holdMarker : null
            ]
        }, index);
    });
    if (content.length === 0 && rendering.hold) content.push(holdMarker);
    return content;
}
function renderBlockElement(node, rendering, key) {
    if (node.name === 'table') return renderRawTable(node, rendering, key);
    if (node.name === 'details') return renderDetails(node, rendering, key);
    const content = renderParts(node.children, rendering);
    if (isHeading(node.name)) {
        const Heading = rendering.components.heading;
        return /*#__PURE__*/ jsx(Heading, {
            depth: headingDepths[node.name],
            align: blockAlign(node.attributes.align),
            children: content
        }, key);
    }
    return renderElement(node, content.length === 0 ? undefined : content, rendering, key);
}
/**
 * A raw `<details>` as `details`: its first `<summary>`, in which nothing is pressable, and the
 * rest. The hold marker ends the summary while it's all there is.
 */ function renderDetails(node, rendering, key) {
    const Details = rendering.components.details;
    const [summary] = elementsOf(node.children, [
        'summary'
    ]);
    const rest = node.children.filter((part)=>part !== summary);
    const label = summary === undefined ? null : renderParts(summary.children, {
        ...rest.length === 0 ? rendering : child(rendering, false),
        inLink: true
    });
    return /*#__PURE__*/ jsx(Details, {
        open: Object.hasOwn(node.attributes, 'open'),
        summary: label,
        children: renderParts(rest, summary !== undefined && rest.length === 0 ? child(rendering, false) : rendering)
    }, key);
}
/** A raw cell's `colspan` or `rowspan`, as a browser reads a number, or `undefined`. */ const span = (written)=>{
    const digits = /^\s*(\d+)/.exec(written ?? '')?.[1];
    return digits === undefined ? undefined : Number(digits);
};
/** `first` and `second`, each in the order of its first columns, in that order together. */ function merged(first, second) {
    const spans = [];
    let index = 0;
    for (const span of second){
        for(let before = first[index]; before !== undefined && before.from <= span.from;){
            spans.push(before);
            before = first[++index];
        }
        spans.push(span);
    }
    for (const span of first.slice(index))spans.push(span);
    return spans;
}
/**
 * The rows of a raw table's row group, `section`, each cell in its column, as the cells of the
 * rows above take columns with `rowspan`: a cell goes in the first column they leave free.
 */ function placedRows(section, head) {
    const group = elementsOf(section.children, [
        'tr'
    ]);
    // The columns the rows above take, in the order of their first columns.
    let above = [];
    return group.map((row, index)=>{
        const left = group.length - index;
        const spans = [];
        let next = 0;
        let column = 0;
        const cells = elementsOf(row.children, [
            'td',
            'th'
        ]).map((cell)=>{
            for(let taken = above[next]; taken !== undefined && taken.from <= column;){
                column = Math.max(column, taken.to);
                taken = above[++next];
            }
            const columns = Math.min(Math.max(span(cell.attributes.colspan) ?? 1, 1), 1_000);
            const written = span(cell.attributes.rowspan);
            const rows = written === undefined ? undefined : Math.min(written === 0 ? left : written, left);
            const placed = {
                cell,
                column,
                columns,
                rows
            };
            if (rows !== undefined && rows > 1) spans.push({
                from: column,
                to: column + columns,
                rows: rows - 1
            });
            column += columns;
            return placed;
        });
        const placed = {
            head,
            cells,
            spannedFirst: above[0]?.from === 0,
            spannedTo: above.reduce((to, taken)=>Math.max(to, taken.to), 0)
        };
        const going = above.flatMap((taken)=>taken.rows > 1 ? [
                {
                    ...taken,
                    rows: taken.rows - 1
                }
            ] : []);
        above = merged(going, spans);
        return placed;
    });
}
function renderRawTable(node, rendering, key) {
    const { table: Table, tableRow: Row, tableCell: Cell } = rendering.components;
    const sections = elementsOf(node.children, [
        'thead',
        'tbody',
        'tfoot'
    ]);
    const rows = sections.flatMap((section)=>placedRows(section, section.name === 'thead'));
    const widths = [];
    let columns = 0;
    for (const { cells } of rows){
        for (const { cell, column, columns: spanned } of cells){
            columns = Math.max(columns, column + spanned);
            const width = textWidth(plainText(cell.children));
            if (spanned === 1) widths[column] = Math.max(widths[column] ?? 0, width);
        }
    }
    const lastRow = rows.length - 1;
    const rendered = rows.map(({ head, cells, spannedFirst: start, spannedTo }, index)=>{
        const end = spannedTo > 0 && spannedTo === columns;
        const lastCell = cells.length - 1;
        return /*#__PURE__*/ jsx(Row, {
            head: head,
            spannedEdges: start && end ? 'both' : start ? 'start' : end ? 'end' : undefined,
            children: cells.map(({ cell, column, rows: spannedRows }, cellIndex)=>/*#__PURE__*/ jsx(Cell, {
                    head: cell.name === 'th',
                    align: tableAlign(cell.attributes.align),
                    column: column,
                    columnWidth: widths[column] ?? 0,
                    colSpan: span(cell.attributes.colspan),
                    rowSpan: spannedRows,
                    children: renderParts(cell.children, child(rendering, index === lastRow && cellIndex === lastCell))
                }, cellIndex))
        }, index);
    });
    const [caption] = elementsOf(node.children, [
        'caption'
    ]);
    const table = /*#__PURE__*/ jsx(Table, {
        head: rows.some((row)=>row.head) ? rendered.filter((_, index)=>rows[index]?.head) : null,
        body: rendered.filter((_, index)=>rows[index]?.head === false),
        caption: caption === undefined ? undefined : renderParts(caption.children, child(rendering, false))
    }, key);
    const markerInCell = (rows.at(-1)?.cells.length ?? 0) > 0;
    return rendering.hold && !markerInCell ? [
        table,
        holdMarker
    ] : table;
}
const Block = /*#__PURE__*/ memo(function Block({ node, ...rendering }) {
    return renderBlock(node, rendering, 0);
});
function renderBlocks(nodes, rendering) {
    const last = nodes.length - 1;
    return nodes.map((node, index)=>renderBlock(node, child(rendering, index === last), index));
}

export { renderBlocks };
