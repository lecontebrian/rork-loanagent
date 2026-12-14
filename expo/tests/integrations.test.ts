import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getBureauAdapter, resolveBureauProvider } from '../lib/credit/bureau';
import { submitReferral } from '../lib/referral/marketplace';
import { createLinkToken, createPaymentIntent } from '../lib/banking/liveServices';

test('a bureau adapter does not invent a score when it is not configured', async () => {
  assert.equal(resolveBureauProvider({}), 'demo');
  const result = await getBureauAdapter({}).pull({
    permissiblePurpose: 'prequalification',
    consentId: 'c1',
    firstName: 'A',
    lastName: 'B',
  });
  assert.equal(result.score, null);
  assert.equal(result.source, 'demo');
});

test('a live bureau response without a score is not filled in', async () => {
  const adapter = getBureauAdapter(
    { EXPO_PUBLIC_CREDIT_BUREAU_PROVIDER: 'array', EXPO_PUBLIC_CREDIT_BUREAU_URL: 'https://bureau.example/pull' },
    async () => new Response(JSON.stringify({ ok: true }), { status: 200 }),
  );
  const result = await adapter.pull({
    permissiblePurpose: 'prequalification',
    consentId: 'c1',
    firstName: 'A',
    lastName: 'B',
  });
  assert.equal(result.provider, 'array');
  assert.equal(result.score, null);
  assert.equal(result.source, 'live');
});

test('a marketplace lead is not sent without consent or a URL', async () => {
  const lead = {
    firstName: 'A',
    lastName: 'B',
    email: 'a@example.com',
    phone: '555',
    loanAmount: 1000,
    loanPurpose: 'Test',
    consent: { accepted: false, statement: 'no', acceptedAt: '2026-01-01T00:00:00.000Z' },
  };
  const refused = await submitReferral(lead, {});
  assert.equal(refused.reference, null);
  assert.match(refused.message, /not sent/);
  const held = await submitReferral({ ...lead, consent: { ...lead.consent, accepted: true } }, {});
  assert.equal(held.source, 'demo');
  assert.equal(held.reference, null);
});

test('plaid and stripe stay in demo mode without a functions URL', async () => {
  const link = await createLinkToken({});
  const payment = await createPaymentIntent(100, {});
  assert.equal(link.linkToken, null);
  assert.equal(link.source, 'demo');
  assert.equal(payment.clientSecret, null);
  assert.equal(payment.source, 'demo');
});
