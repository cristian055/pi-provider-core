import { use, createContext } from 'react';

const TickerContext = /* @__PURE__ */ createContext(null);
function useTickerContext(part) {
    const value = use(TickerContext);
    if (value === null) throw new Error(`${part} must be inside Ticker.Root.`);
    return value;
}
const TickerItemsContext = /* @__PURE__ */ createContext(null);
function useTickerItemsContext() {
    const value = use(TickerItemsContext);
    if (value === null) throw new Error('Ticker.Item must be inside Ticker.Viewport.');
    return value;
}

export { TickerContext, TickerItemsContext, useTickerContext, useTickerItemsContext };
