/**
 * Soft-pull adapter. A missing partner config never invents a score.
 * Live providers (Experian, Equifax, TransUnion, or an aggregator such as
 * Array or Bloom) implement CreditBureauAdapter and are selected by
 * EXPO_PUBLIC_CREDIT_BUREAU_PROVIDER.
 */
export type BureauProviderId = 'experian' | 'equifax' | 'transunion' | 'array' | 'bloom' | 'demo';

export interface SoftPullRequest {
  permissiblePurpose: 'prequalification';
  consentId: string;
  firstName: string;
  lastName: string;
  last4?: string;
}

export interface SoftPullResult {
  provider: BureauProviderId;
  score: number | null;
  source: 'live' | 'demo';
  message: string;
}

export interface CreditBureauAdapter {
  id: BureauProviderId;
  pull(request: SoftPullRequest): Promise<SoftPullResult>;
}

export const demoBureauAdapter: CreditBureauAdapter = {
  id: 'demo',
  async pull() {
    return {
      provider: 'demo',
      score: null,
      source: 'demo',
      message: 'No credit bureau is configured. Loan Agent did not pull a file and did not create a score.',
    };
  },
};

const KNOWN: BureauProviderId[] = ['experian', 'equifax', 'transunion', 'array', 'bloom'];

export function resolveBureauProvider(env: Record<string, string | undefined>): BureauProviderId {
  const raw = (env.EXPO_PUBLIC_CREDIT_BUREAU_PROVIDER || '').trim().toLowerCase();
  if (KNOWN.includes(raw as BureauProviderId) && (env.EXPO_PUBLIC_CREDIT_BUREAU_URL || '').trim()) {
    return raw as BureauProviderId;
  }
  return 'demo';
}

export function createHttpBureauAdapter(
  id: BureauProviderId,
  endpoint: string,
  fetchImpl: typeof fetch = globalThis.fetch,
): CreditBureauAdapter {
  return {
    id,
    async pull(request) {
      const response = await fetchImpl(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });
      if (!response.ok) {
        return {
          provider: id,
          score: null,
          source: 'live',
          message: 'The bureau adapter responded with an error. No score was saved.',
        };
      }
      const body = await response.json() as { score?: unknown };
      const score = typeof body.score === 'number' && body.score >= 300 && body.score <= 850 ? body.score : null;
      return {
        provider: id,
        score,
        source: 'live',
        message: score == null
          ? 'The bureau response did not include a usable score.'
          : 'Score returned by the configured bureau adapter.',
      };
    },
  };
}

export function getBureauAdapter(
  env: Record<string, string | undefined> = process.env as Record<string, string | undefined>,
  fetchImpl?: typeof fetch,
): CreditBureauAdapter {
  const id = resolveBureauProvider(env);
  if (id === 'demo') return demoBureauAdapter;
  return createHttpBureauAdapter(id, (env.EXPO_PUBLIC_CREDIT_BUREAU_URL || '').trim(), fetchImpl);
}
