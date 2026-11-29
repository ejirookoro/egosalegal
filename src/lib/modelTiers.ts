import { ComplexityTier, getSelfServeDocumentById } from "./pricing-data";
import { FirmSettings } from "./types";

export type ModelTier = ComplexityTier;

export interface TierModelResolution {
  tier: ComplexityTier;
  primaryModel: string;
  customApiUrl?: string;
  customApiKey?: string;
}

/**
 * Automatically maps any selected document ID to its server-side complexity tier.
 * Never exposed to end users on the public website.
 */
export function getTierForService(serviceId: string): ComplexityTier {
  const doc = getSelfServeDocumentById(serviceId);
  return doc?.complexityTier ?? "tier2";
}

/**
 * Resolves the configured legal document generation model slot for a given complexity tier.
 * Priority: Attorney Portal Settings override -> .env DOCGEN_MODEL_TIER_X -> intelligent provider default.
 */
export function resolveModelSlotForTier(
  tier: ComplexityTier,
  settings?: Partial<FirmSettings>
): TierModelResolution {
  const customApiUrl =
    settings?.docgenCustomApiUrl?.trim() ||
    process.env.DOCGEN_CUSTOM_API_URL?.trim() ||
    undefined;
  const customApiKey = process.env.DOCGEN_CUSTOM_API_KEY?.trim() || undefined;

  if (tier === "tier1") {
    const primaryModel =
      settings?.docgenModelTier1?.trim() ||
      process.env.DOCGEN_MODEL_TIER_1?.trim() ||
      "openai/gpt-oss-20b";
    return { tier, primaryModel, customApiUrl, customApiKey };
  }

  if (tier === "tier3") {
    const primaryModel =
      settings?.docgenModelTier3?.trim() ||
      process.env.DOCGEN_MODEL_TIER_3?.trim() ||
      "gemini-3.1-pro-preview";
    return { tier, primaryModel, customApiUrl, customApiKey };
  }

  const primaryModel =
    settings?.docgenModelTier2?.trim() ||
    process.env.DOCGEN_MODEL_TIER_2?.trim() ||
    "gemini-3.8-flash";
  return { tier: "tier2", primaryModel, customApiUrl, customApiKey };
}
