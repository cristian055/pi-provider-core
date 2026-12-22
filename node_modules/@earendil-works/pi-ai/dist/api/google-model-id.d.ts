/** Whether the model ID names a model that takes `thinkingLevel`: Gemini 3 Pro or Flash, Gemini 4+, Gemma 4. */
export declare function usesThinkingLevelById(modelId: string): boolean;
/** Whether the model ID names Gemini 3 or later by its version, such as gemini-3.1-pro or vendor-gemini-4-argon. */
export declare function isGemini3OrLaterById(modelId: string): boolean;
/** The major version in a Gemini model ID, such as 4 for gemini-4-argon; undefined without one. */
export declare function getGeminiMajorVersion(modelId: string): number | undefined;
//# sourceMappingURL=google-model-id.d.ts.map