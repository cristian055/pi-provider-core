import type { Provider } from "../models.ts";
export interface RadiusProviderOptions {
    id?: string;
    name?: string;
    gateway?: string;
    /** The app signing in, as Radius names its products (`RadiusOAuthOptions.product`). */
    product?: string;
}
/** Radius gateway provider with a persisted, dynamically refreshed catalog. */
export declare function radiusProvider(options?: RadiusProviderOptions): Provider<"pi-messages">;
//# sourceMappingURL=radius.d.ts.map