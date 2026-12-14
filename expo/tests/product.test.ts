import assert from 'node:assert/strict';
import { test } from 'node:test';
import { explainOffer, oddsImprovements } from '../lib/offerCopy';
import { deriveFeatureFlags } from '../lib/features';
import { recognizeDocument } from '../lib/ocr';
import { payoffPoints, remainingBalance } from '../utils/underwriting';
import { readSupabaseSettings } from '../lib/supabaseConfig';

test('offer copy states the payment and the interest', () => {
  const copy = explainOffer({
    amount: 10000,
    interestRate: 8,
    termMonths: 36,
    monthlyPayment: 313.36,
    totalPayment: 11281,
  }, 680);
  assert.match(copy.monthly, /\$313 a month for 36 months/);
  assert.match(copy.interest, /\$1,281 in interest/);
  assert.ok(copy.betterRate.some((tip) => tip.includes('700')));
});

test('simulator tips point at the score steps and the payment share', () => {
  const tips = oddsImprovements({
    creditScore: 640,
    loanAmount: 20000,
    monthlyPayment: 700,
    monthlyIncome: 3000,
  });
  assert.ok(tips.some((tip) => tip.includes('750')));
  assert.ok(tips.some((tip) => tip.includes('15%')));
});

test('p2p, affiliate, and credit repair stay off unless the flag is exactly true', () => {
  assert.deepEqual(deriveFeatureFlags({}), { p2p: false, affiliate: false, creditRepair: false });
  assert.equal(deriveFeatureFlags({ EXPO_PUBLIC_FEATURE_P2P: 'TRUE' }).p2p, false);
  assert.equal(deriveFeatureFlags({ EXPO_PUBLIC_FEATURE_P2P: 'true' }).p2p, true);
});

test('ocr stays manual when no endpoint is configured', async () => {
  const result = await recognizeDocument({ base64: 'abc' }, {});
  assert.deepEqual(result, { text: '', provider: 'manual' });
});

test('payoff balance falls to zero at the end of the term', () => {
  assert.equal(remainingBalance(12000, 0, 12, 0), 12000);
  assert.equal(remainingBalance(12000, 0, 12, 6), 6000);
  assert.equal(remainingBalance(12000, 0, 12, 12), 0);
  const points = payoffPoints(10000, 6, 36, 4);
  assert.equal(points[0].value > points[points.length - 1].value, true);
  assert.equal(points[points.length - 1].value, 0);
});

test('supabase stays off until both url and anon key are set', () => {
  assert.equal(readSupabaseSettings({}).enabled, false);
  assert.equal(readSupabaseSettings({ EXPO_PUBLIC_SUPABASE_URL: 'https://example.supabase.co' }).enabled, false);
  assert.equal(readSupabaseSettings({
    EXPO_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
    EXPO_PUBLIC_SUPABASE_ANON_KEY: 'anon',
  }).enabled, true);
});
