/**
 * What the app can honestly claim for each integration.
 * A publishable key or partner id alone does not make the live service run.
 */
export interface ServiceFlags {
  plaid: boolean;
  experian: boolean;
  stripe: boolean;
  hostedAgent: boolean;
}

export type BankLinkMode = 'on-device-demo' | 'link-token-required';
export type CreditScoreMode = 'illustrative' | 'partner-id-only';
export type PaymentsMode = 'not-charged' | 'publishable-key-only';
export type CoachMode = 'on-device' | 'hosted';

export interface ServiceMode {
  bankLink: BankLinkMode;
  creditScore: CreditScoreMode;
  payments: PaymentsMode;
  coach: CoachMode;
}

export function serviceMode(flags: ServiceFlags): ServiceMode {
  return {
    bankLink: flags.plaid ? 'link-token-required' : 'on-device-demo',
    creditScore: flags.experian ? 'partner-id-only' : 'illustrative',
    payments: flags.stripe ? 'publishable-key-only' : 'not-charged',
    coach: flags.hostedAgent ? 'hosted' : 'on-device',
  };
}

export const DEMO_COPY = {
  offers: 'Sample estimates for comparison. A lender still has to approve any loan.',
  score: 'Illustrative score from what you entered. Not a credit bureau report.',
  bank: 'Demo bank link stored on this device. Loan Agent does not see a bank login.',
  premium: 'Preview plans only. Loan Agent does not charge a card.',
  repair: 'Practice credit-repair worksheet. Nothing is filed and nothing is charged.',
  p2p: 'Practice lending. No money moves to another person.',
  affiliate: 'Sample referral desk. No commissions are paid.',
  invest: 'Sample investment choices. No brokerage account is opened.',
  face: 'This check stays on the device. It is not an identity-verification provider.',
  accounts: 'Sample accounts stored on this device. These are not balances you owe.',
  lenders: 'Placeholder directory. Phone numbers and websites here are not real lender contacts.',
} as const;
