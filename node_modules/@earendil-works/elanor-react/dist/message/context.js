import { createContext, use } from 'react';

const MessageContext = /* @__PURE__ */ createContext(null);
function useMessageContext(part) {
    const value = use(MessageContext);
    if (value === null) throw new Error(`${part} must be inside Message.Root.`);
    return value;
}

export { MessageContext, useMessageContext };
