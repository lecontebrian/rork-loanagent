export interface LinkTokenResult {
  source: 'plaid' | 'demo';
  linkToken: string | null;
  message: string;
}

export interface PaymentIntentResult {
  source: 'stripe' | 'demo';
  clientSecret: string | null;
  message: string;
}

function functionsBase(env: Record<string, string | undefined>): string {
  return (env.EXPO_PUBLIC_SUPABASE_FUNCTIONS_URL || '').trim().replace(/\/$/, '');
}

/** Asks the Supabase Edge Function for a Plaid link token. Secrets stay on the server. */
export async function createLinkToken(
  env: Record<string, string | undefined> = process.env as Record<string, string | undefined>,
  fetchImpl: typeof fetch = globalThis.fetch,
): Promise<LinkTokenResult> {
  const base = functionsBase(env);
  if (!base) {
    return {
      source: 'demo',
      linkToken: null,
      message: 'No Supabase functions URL is set. Bank linking stays a demo on this device.',
    };
  }
  const response = await fetchImpl(`${base}/plaid-link-token`, { method: 'POST' });
  if (!response.ok) {
    return { source: 'plaid', linkToken: null, message: 'The link-token function did not return a token.' };
  }
  const body = await response.json() as { linkToken?: unknown };
  return {
    source: 'plaid',
    linkToken: typeof body.linkToken === 'string' ? body.linkToken : null,
    message: typeof body.linkToken === 'string'
      ? 'Plaid returned a link token. Opening Link still needs the Plaid SDK in a dev build.'
      : 'The function responded without a link token.',
  };
}

/** Asks the Edge Function to create a Stripe PaymentIntent. The app never sees the secret key. */
export async function createPaymentIntent(
  amountCents: number,
  env: Record<string, string | undefined> = process.env as Record<string, string | undefined>,
  fetchImpl: typeof fetch = globalThis.fetch,
): Promise<PaymentIntentResult> {
  const base = functionsBase(env);
  if (!base) {
    return {
      source: 'demo',
      clientSecret: null,
      message: 'No Supabase functions URL is set. This card is not charged.',
    };
  }
  const response = await fetchImpl(`${base}/stripe-payment-intent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amountCents }),
  });
  if (!response.ok) {
    return { source: 'stripe', clientSecret: null, message: 'The payment function did not create an intent. Nothing was charged.' };
  }
  const body = await response.json() as { clientSecret?: unknown };
  return {
    source: 'stripe',
    clientSecret: typeof body.clientSecret === 'string' ? body.clientSecret : null,
    message: typeof body.clientSecret === 'string'
      ? 'Stripe created a payment intent. Confirming it still needs the Stripe SDK.'
      : 'The function responded without a client secret. Nothing was charged.',
  };
}
