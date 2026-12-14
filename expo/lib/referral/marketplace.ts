export interface ReferralConsent {
  accepted: boolean;
  statement: string;
  acceptedAt: string;
}

export interface ReferralLead {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  loanAmount: number;
  loanPurpose: string;
  consent: ReferralConsent;
}

export interface ReferralResult {
  source: 'marketplace' | 'demo';
  reference: string | null;
  message: string;
}

export const REFERRAL_DISCLOSURE =
  'Sending this form asks a lending marketplace to contact you about loan options. Loan Agent is not the lender, this is not an application approval, and you can say no. The marketplace, such as Even, Engine by MoneyLion, or LendingTree, would make its own credit decision.';

export function referralEndpoint(env: Record<string, string | undefined>): string {
  return (env.EXPO_PUBLIC_LENDER_MARKETPLACE_URL || '').trim();
}

export async function submitReferral(
  lead: ReferralLead,
  env: Record<string, string | undefined> = process.env as Record<string, string | undefined>,
  fetchImpl: typeof fetch = globalThis.fetch,
): Promise<ReferralResult> {
  if (!lead.consent.accepted) {
    return {
      source: 'demo',
      reference: null,
      message: 'The lead was not sent because consent was not recorded.',
    };
  }
  const endpoint = referralEndpoint(env);
  if (!endpoint) {
    return {
      source: 'demo',
      reference: null,
      message: 'No marketplace URL is configured. The lead stayed on this device and was not sent to a lender.',
    };
  }
  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(lead),
  });
  if (!response.ok) {
    return {
      source: 'marketplace',
      reference: null,
      message: 'The marketplace did not accept the lead. Nothing was approved.',
    };
  }
  const body = await response.json() as { reference?: unknown };
  return {
    source: 'marketplace',
    reference: typeof body.reference === 'string' ? body.reference : null,
    message: 'The marketplace accepted the lead for follow-up. That is not a loan approval.',
  };
}
