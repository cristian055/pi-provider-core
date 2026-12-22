export interface FileTreeNode {
    /** Unique, stable id (for example the path). */
    id: string;
    /** Display name. Also used for type-ahead. */
    name: string;
    /** Present on folders, even when empty. */
    children?: ReadonlyArray<FileTreeNode> | undefined;
}
export interface FileTreeNodeMeta<Node extends FileTreeNode> {
    node: Node;
    parentId: string | null;
    level: number;
}
export interface FileTreeRow<Node extends FileTreeNode> {
    node: Node;
    level: number;
    posInSet: number;
    setSize: number;
    isFolder: boolean;
    expanded: boolean;
}
/** One pass over all nodes; gives O(1) parent and level lookups. */
export declare function indexNodes<Node extends FileTreeNode>(items: ReadonlyArray<Node>): Map<string, FileTreeNodeMeta<Node>>;
/** The rows a person can see, in order: closed folders hide their descendants. */
export declare function flattenVisible<Node extends FileTreeNode>(items: ReadonlyArray<Node>, expanded: ReadonlySet<string>): Array<FileTreeRow<Node>>;
export declare function ancestorIds<Node extends FileTreeNode>(index: ReadonlyMap<string, FileTreeNodeMeta<Node>>, id: string): string[];
/** Holds the roving tab stop outside React state, so a focus move re-renders only two rows. */
export interface TabStopStore {
    get: () => string | null;
    set: (id: string | null) => void;
    subscribe: (listener: () => void) => () => void;
}
export declare function createTabStopStore(initial: string | null): TabStopStore;
