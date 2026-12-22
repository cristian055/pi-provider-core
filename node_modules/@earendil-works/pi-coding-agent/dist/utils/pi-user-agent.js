import { formatUserAgent } from "@earendil-works/pi-ai";
/** pi's `User-Agent` for its own requests to pi.dev, ending in its client token `pi-coding-agent`. */
export function getPiUserAgent(version) {
    return formatUserAgent({ userAgent: "detailed", version, client: "pi-coding-agent" });
}
//# sourceMappingURL=pi-user-agent.js.map