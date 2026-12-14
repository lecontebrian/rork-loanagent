/**
 * Optional product areas stay off until Brian turns them on.
 * A missing or any value other than "true" keeps the feature hidden.
 */
export interface FeatureFlags {
  p2p: boolean;
  affiliate: boolean;
  creditRepair: boolean;
}

export function deriveFeatureFlags(env: Record<string, string | undefined>): FeatureFlags {
  return {
    p2p: env.EXPO_PUBLIC_FEATURE_P2P === 'true',
    affiliate: env.EXPO_PUBLIC_FEATURE_AFFILIATE === 'true',
    creditRepair: env.EXPO_PUBLIC_FEATURE_CREDIT_REPAIR === 'true',
  };
}

export const featureFlags = deriveFeatureFlags(process.env as Record<string, string | undefined>);
