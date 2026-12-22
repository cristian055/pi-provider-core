import type { ClassifierApi, ClassifierContext, ClassifierFunction, ClassifierModel, ClassifierOptions, ClassifierResult } from "./types.ts";
export type ClassifierApiFunction = (model: ClassifierModel<ClassifierApi>, context: ClassifierContext, options?: ClassifierOptions) => Promise<ClassifierResult>;
export interface ClassifierApiProvider<TApi extends ClassifierApi = ClassifierApi, TOptions extends ClassifierOptions = ClassifierOptions> {
    api: TApi;
    classify: ClassifierFunction<TOptions>;
}
interface ClassifierApiProviderInternal {
    api: ClassifierApi;
    classify: ClassifierApiFunction;
}
export declare function registerClassifierApiProvider<TApi extends ClassifierApi, TOptions extends ClassifierOptions>(provider: ClassifierApiProvider<TApi, TOptions>, sourceId?: string): void;
export declare function getClassifierApiProvider(api: ClassifierApi): ClassifierApiProviderInternal | undefined;
export {};
//# sourceMappingURL=classifier-api-registry.d.ts.map