import { AiSearchSample, SearchAsYouTypeSample, SmartAnswersSample } from "./searchSamples";
import { InsightsSample, MerchandisingSample } from "./searchControlSamples";
import { AutomatedSupportSample, CustomActionsSample, LeadCaptureSample, ProactivePromptsSample } from "./assistantSamples";
import { AskAiFiltersSample, CartAssistantSample, ProductPageQaSample, ProductRecommendationsSample } from "./ecommerceSamples";
import { AiConnectorsSample } from "./connectorSamples";
import { LookAndLayoutSample, ProductRulesSample, TrainingSample } from "./customizationSamples";
import { WhereNobiAppearsSample } from "./launcherSamples";

/** The sample screen each feature page shows, by the feature's slug. */
export const FEATURE_SAMPLES = {
  "ai-search": AiSearchSample,
  "search-as-you-type": SearchAsYouTypeSample,
  "smart-answers": SmartAnswersSample,
  merchandising: MerchandisingSample,
  insights: InsightsSample,
  "automated-support": AutomatedSupportSample,
  "product-page-qa": ProductPageQaSample,
  "product-recommendations": ProductRecommendationsSample,
  "cart-assistant": CartAssistantSample,
  "ask-ai-filters": AskAiFiltersSample,
  "lead-capture": LeadCaptureSample,
  "proactive-prompts": ProactivePromptsSample,
  "custom-actions": CustomActionsSample,
  "ai-connectors": AiConnectorsSample,
  "look-and-layout": LookAndLayoutSample,
  "where-nobi-appears": WhereNobiAppearsSample,
  training: TrainingSample,
  "product-rules": ProductRulesSample,
};
