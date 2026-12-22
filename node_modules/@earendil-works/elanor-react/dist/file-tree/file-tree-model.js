/** One pass over all nodes; gives O(1) parent and level lookups. */ function indexNodes(items) {
    const index = new Map();
    const visit = (nodes, parentId, level)=>{
        for (const node of nodes){
            index.set(node.id, {
                node,
                parentId,
                level
            });
            if (node.children) {
                // SAFETY: assumes a Node's children are Nodes; FileTreeNode types them as plain FileTreeNodes.
                visit(node.children, node.id, level + 1);
            }
        }
    };
    visit(items, null, 1);
    return index;
}
/** The rows a person can see, in order: closed folders hide their descendants. */ function flattenVisible(items, expanded) {
    const rows = [];
    const visit = (nodes, level)=>{
        for(let index = 0; index < nodes.length; index++){
            const node = nodes[index];
            const isFolder = node.children !== undefined;
            const isExpanded = isFolder && expanded.has(node.id);
            rows.push({
                node,
                level,
                posInSet: index + 1,
                setSize: nodes.length,
                isFolder,
                expanded: isExpanded
            });
            if (isExpanded) {
                // SAFETY: assumes a Node's children are Nodes, as in `indexNodes`.
                visit(node.children, level + 1);
            }
        }
    };
    visit(items, 1);
    return rows;
}
function ancestorIds(index, id) {
    const ids = [];
    let parentId = index.get(id)?.parentId ?? null;
    while(parentId !== null){
        ids.push(parentId);
        parentId = index.get(parentId)?.parentId ?? null;
    }
    return ids;
}
function createTabStopStore(initial) {
    let value = initial;
    const listeners = new Set();
    return {
        get: ()=>value,
        set (id) {
            if (id === value) return;
            value = id;
            for (const listener of listeners)listener();
        },
        subscribe (listener) {
            listeners.add(listener);
            return ()=>listeners.delete(listener);
        }
    };
}

export { ancestorIds, createTabStopStore, flattenVisible, indexNodes };
