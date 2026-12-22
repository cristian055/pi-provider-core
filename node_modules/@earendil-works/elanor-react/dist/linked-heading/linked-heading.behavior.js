/**
 * Moves the page to a server-rendered `LinkedHeading`'s heading when its button copies the link,
 * as the React component does. The copying is `createCopyButton`'s.
 */ function createLinkedHeading(root) {
    const heading = root.querySelector('[id]');
    const button = root.querySelector('button');
    if (!heading || !button) throw new Error('LinkedHeading needs a heading with an id and a button.');
    const { id } = heading;
    function onClick() {
        location.hash = id;
    }
    button.addEventListener('click', onClick);
    return {
        destroy () {
            button.removeEventListener('click', onClick);
        }
    };
}

export { createLinkedHeading };
