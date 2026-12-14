// Stripe PaymentIntent function. Deploy with:
// supabase functions deploy stripe-payment-intent
// Secret (never put this in the app): STRIPE_SECRET_KEY
// Body: { "amountCents": 999 }
// Returns { clientSecret } or { error }. Creating an intent does not capture funds
// until a later confirm step in the Stripe SDK.

Deno.serve(async (request) => {
  const secret = Deno.env.get('STRIPE_SECRET_KEY') || '';
  if (!secret) {
    return Response.json(
      { clientSecret: null, error: 'Stripe secret is not set on this function.' },
      { status: 501 },
    );
  }
  const payload = await request.json().catch(() => ({})) as { amountCents?: unknown };
  const amount = typeof payload.amountCents === 'number' ? Math.round(payload.amountCents) : 0;
  if (amount < 50) {
    return Response.json({ clientSecret: null, error: 'Amount must be at least 50 cents.' }, { status: 400 });
  }
  const body = new URLSearchParams({
    amount: String(amount),
    currency: 'usd',
    'automatic_payment_methods[enabled]': 'true',
  });
  const response = await fetch('https://api.stripe.com/v1/payment_intents', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secret}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
  });
  const json = await response.json();
  if (!response.ok) {
    return Response.json({ clientSecret: null, error: 'Stripe did not create a payment intent.' }, { status: 502 });
  }
  return Response.json({ clientSecret: json.client_secret ?? null });
});
