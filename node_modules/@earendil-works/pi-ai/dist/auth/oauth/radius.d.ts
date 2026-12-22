/**
 * Radius gateway OAuth flow.
 *
 * Radius is a pi-messages gateway. OAuth client APIs live on the configured
 * gateway; only the interactive browser authorization endpoint is discovered.
 * Model catalog loading is owned by the Radius provider.
 *
 * Browser sign-in sends the browser back to the app's redirect catcher when the app has one
 * (`AuthInteraction.catchRedirect`), else to this flow's own loopback callback server; pasting the
 * final address from the browser finishes it too.
 *
 * An app may name its product (`RadiusOAuthOptions.product`, such as `pi-roam`). Radius reads it
 * when the sign-in creates or finds an unfunded account and decides what to offer it; it grants
 * nothing, and a Radius that doesn't know it ignores it.
 *
 * NOTE: This module uses node:http (via callback-server.ts) for the OAuth callback server.
 * It is only intended for CLI use, not browser environments.
 */
import type { OAuthAuth } from "../types.ts";
export interface RadiusOAuthOptions {
    name: string;
    gateway: string;
    /** The app signing in, as Radius names its products (`pi-roam`); Radius decides what its new accounts are offered. */
    product?: string;
}
export declare function createRadiusOAuth(options: RadiusOAuthOptions): OAuthAuth;
//# sourceMappingURL=radius.d.ts.map