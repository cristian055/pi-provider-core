import values from "./data/xai.json" with { type: "json" };
import { type ChatModelCatalog, type ClassifierModelCatalog, type ImageModelCatalog } from "../model-catalog.ts";
export declare const XAI_MODELS: ChatModelCatalog<typeof values, "xai">;
export declare const XAI_IMAGE_MODELS: ImageModelCatalog<typeof values, "xai">;
export declare const XAI_CLASSIFIER_MODELS: ClassifierModelCatalog<typeof values, "xai">;
//# sourceMappingURL=xai.models.d.ts.map