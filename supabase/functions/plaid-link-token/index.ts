// Plaid link-token function. Deploy with:
// supabase functions deploy plaid-link-token
// Secrets (never put these in the app):
//   PLAID_CLIENT_ID, PLAID_SECRET, PLAID_ENV (sandbox | development | production)
// Returns { linkToken } or { error }.

Deno.serve(async () => {
  const clientId = Deno.env.get('PLAID_CLIENT_ID') || '';
  const secret = Deno.env.get('PLAID_SECRET') || '';
  const env = Deno.env.get('PLAID_ENV') || 'sandbox';
  if (!clientId || !secret) {
    return Response.json(
      { linkToken: null, error: 'Plaid secrets are not set on this function.' },
      { status: 501 },
    );
  }
  const host = env === 'production'
    ? 'https://production.plaid.com'
    : env === 'development'
      ? 'https://development.plaid.com'
      : 'https://sandbox.plaid.com';
  const response = await fetch(`${host}/link/token/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: clientId,
      secret,
      client_name: 'Loan Agent',
      language: 'en',
      country_codes: ['US'],
      user: { client_user_id: 'loanagent-user' },
      products: ['auth'],
    }),
  });
  const body = await response.json();
  if (!response.ok) {
    return Response.json({ linkToken: null, error: 'Plaid refused the link token request.' }, { status: 502 });
  }
  return Response.json({ linkToken: body.link_token ?? null });
});
