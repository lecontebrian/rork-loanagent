import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateAmortization, calculateDTI, calculateLTV, THRESHOLDS } from '../utils/underwriting';
import { evaluateRules } from '../utils/rulesEngine';
import { deriveServices } from '../lib/config';
import { serviceMode } from '../lib/serviceMode';
import { applyAppearance, getPalette, resolveScheme, scaleFont, textScaleFor, themeRadius } from '../lib/theme/runtime';
import { isErrorReportingEnabled, parseSentryDsn } from '../lib/errorReporting';

test('amortization matches the standard payment formula', () => {
  const result = calculateAmortization(10000, 6, 36);
  const monthlyRate = 0.06 / 12;
  const pow = (1 + monthlyRate) ** 36;
  const expected = 10000 * ((monthlyRate * pow) / (pow - 1));
  const expectedMonthly = Math.round(expected * 100) / 100;
  const expectedTotal = Math.round(expected * 36 * 100) / 100;
  assert.equal(result.monthlyPayment, expectedMonthly);
  assert.equal(result.totalPayment, expectedTotal);
  assert.equal(result.totalInterest, Math.round((expected * 36 - 10000) * 100) / 100);
  assert.ok(result.totalInterest > 0);
});

test('zero interest splits principal evenly', () => {
  const result = calculateAmortization(12000, 0, 12);
  assert.equal(result.monthlyPayment, 1000);
  assert.equal(result.totalInterest, 0);
  assert.equal(result.totalPayment, 12000);
});

test('non-positive principal or term does not invent a payment', () => {
  assert.equal(calculateAmortization(0, 7.5, 60).monthlyPayment, 0);
  assert.equal(calculateAmortization(5000, 7.5, 0).monthlyPayment, 0);
  assert.equal(calculateAmortization(-1, 7.5, 12).monthlyPayment, 0);
});

test('DTI flags follow the published thresholds', () => {
  const healthy = calculateDTI(1000, 60000);
  assert.equal(healthy.flag, 'Success');
  assert.ok(healthy.ratio < THRESHOLDS.DTI_WARN);

  const elevated = calculateDTI(2000, 60000);
  assert.equal(elevated.ratio, 40);
  assert.equal(elevated.flag, 'Warning');

  const failing = calculateDTI(2500, 60000);
  assert.equal(failing.ratio, 50);
  assert.equal(failing.flag, 'CriticalFail');

  assert.equal(calculateDTI(400, 0).flag, 'CriticalFail');
});

test('LTV flags follow the published thresholds', () => {
  assert.equal(calculateLTV(50000, 100000).flag, 'Success');
  assert.equal(calculateLTV(75000, 100000).flag, 'Warning');
  assert.equal(calculateLTV(90000, 100000).flag, 'CriticalFail');
  assert.equal(calculateLTV(10000, 0).flag, 'CriticalFail');
});

test('rules engine reports DTI, LTV, and payment-to-income without using a model', () => {
  const dti = calculateDTI(2500, 60000);
  const ltv = calculateLTV(90000, 100000);
  const flags = evaluateRules(dti, ltv);
  const byMetric = Object.fromEntries(flags.map((flag) => [flag.metric, flag]));
  assert.equal(byMetric.DTI.severity, 'CriticalFail');
  assert.equal(byMetric.LTV.severity, 'CriticalFail');
  assert.equal(byMetric['Payment-to-Income'].severity, 'Warning');
  assert.match(byMetric.DTI.detail, /43%/);
});

test('empty env keeps every external service off', () => {
  const services = deriveServices({});
  assert.equal(services.plaid, false);
  assert.equal(services.experian, false);
  assert.equal(services.stripe, false);
  assert.equal(services.hostedAgent, false);
  assert.equal(services.sentry, false);
  assert.deepEqual(serviceMode(services), {
    bankLink: 'on-device-demo',
    creditScore: 'illustrative',
    payments: 'not-charged',
    coach: 'on-device',
  });
});

test('a set key does not pretend the live call is finished', () => {
  const mode = serviceMode({
    plaid: true,
    experian: true,
    stripe: true,
    hostedAgent: true,
  });
  assert.equal(mode.bankLink, 'link-token-required');
  assert.equal(mode.creditScore, 'partner-id-only');
  assert.equal(mode.payments, 'publishable-key-only');
  assert.equal(mode.coach, 'hosted');
});

test('blank strings count as unset', () => {
  const services = deriveServices({
    EXPO_PUBLIC_PLAID_CLIENT_ID: '   ',
    EXPO_PUBLIC_SENTRY_DSN: '',
  });
  assert.equal(services.plaid, false);
  assert.equal(services.sentry, false);
});

test('theme and text size resolve from settings', () => {
  assert.equal(resolveScheme('system', 'light'), 'light');
  assert.equal(resolveScheme('system', null), 'dark');
  assert.equal(resolveScheme('light', 'dark'), 'light');
  assert.equal(textScaleFor('small'), 0.9);
  assert.equal(textScaleFor('medium'), 1);
  assert.equal(textScaleFor('large'), 1.2);

  applyAppearance('light', 1.2);
  assert.equal(getPalette().background, '#000000');
  assert.equal(getPalette().primary, '#00A651');
  assert.equal(getPalette().onPrimary, '#000000');
  assert.equal(scaleFont(16), 19.2);

  applyAppearance('dark', 1);
  assert.equal(getPalette().background, '#000000');
  assert.equal(getPalette().primaryLight, '#2BE07A');
  assert.equal(getPalette().primaryDark, '#007A3B');
  assert.equal(scaleFont(16), 16);
  assert.equal(themeRadius(16), 19);
  assert.equal(themeRadius(999), 999);
});

test('sentry reporting stays off until a DSN is set', () => {
  assert.equal(isErrorReportingEnabled(undefined), false);
  assert.equal(isErrorReportingEnabled('  '), false);
  assert.equal(parseSentryDsn(''), null);
  assert.equal(parseSentryDsn('not a url'), null);
  assert.deepEqual(parseSentryDsn('https://public-key@o123.ingest.sentry.io/456'), {
    key: 'public-key',
    storeUrl: 'https://o123.ingest.sentry.io/api/456/store/',
  });
});
