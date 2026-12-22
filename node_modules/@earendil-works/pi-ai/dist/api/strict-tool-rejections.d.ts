/** Why Claude refused a request's strict tools, as recorded in a fallback diagnostic. */
export type StrictToolRejectionReason = 
/** The strict tools exceed Claude's limits. */
"strict_tool_limits_exceeded"
/** A strict tool schema has a keyword that is not part of JSON Schema, which Claude 5.6 and later reject. */
 | "strict_tool_schema_unsupported"
/** The reply stopped because Claude could not produce output matching a strict schema. */
 | "schema_enforcement_failed";
/** Returns why a provider error message rejects the request's strict tools, or undefined for any other error. */
export declare function strictToolRejectionReason(message: string): StrictToolRejectionReason | undefined;
/**
 * Records that Claude rejected a session's strict tools; does nothing without a session. Keeps at most
 * `MAX_SESSIONS_WITH_REJECTED_STRICT_TOOLS` sessions.
 *
 * Entries are normally freed by `cleanupSessionResources(sessionId)` when a session ends. The cap bounds memory for
 * library users that never call it; a dropped session just pays one more rejection.
 */
export declare function markStrictToolsRejected(sessionId: string | undefined): void;
/** Returns true when Claude rejected the strict tools of an earlier request of this session. */
export declare function haveStrictToolsBeenRejected(sessionId: string | undefined): boolean;
//# sourceMappingURL=strict-tool-rejections.d.ts.map