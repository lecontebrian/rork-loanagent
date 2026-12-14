export const privacyPolicy = [
  {
    title: 'Who we are',
    body: 'Loan Agent is a personal workspace for comparing sample loan numbers, tracking a budget, and storing documents on your device. Loan Agent is not a lender and does not approve loans.',
  },
  {
    title: 'What stays on the device',
    body: 'Your profile, illustrative credit score, sample offers, applications, budget, and documents are saved on this device with AsyncStorage. Clearing data in Settings removes that copy.',
  },
  {
    title: 'Optional accounts',
    body: 'If a Supabase URL and anon key are configured, email sign-in can store the same workspace in your Supabase project so another signed-in device can load it. Row-level security is documented with the schema. Without those keys, nothing is uploaded.',
  },
  {
    title: 'Optional crash reports',
    body: 'If a Sentry DSN is set, the app can send the error message and stack when something crashes. It does not send your loan application. With the DSN empty, no report is sent.',
  },
  {
    title: 'Camera and photos',
    body: 'The camera and photo library are used only when you scan a document or take the on-device face check. Images stay on the device unless you configure a document OCR endpoint or Supabase storage.',
  },
  {
    title: 'Scores, banks, and payments',
    body: 'The credit score is illustrative unless a bureau integration is completed later. Bank linking and Premium do not charge a card or read a bank login in this build. Sample offers are estimates.',
  },
  {
    title: 'What we do not do',
    body: 'This build does not sell personal information, does not pull a credit report, and does not submit a loan to a lender.',
  },
];

export const termsOfUse = [
  {
    title: 'A workspace, not a loan',
    body: 'Loan Agent shows estimates and stores what you enter. It does not offer credit, guarantee approval, or set an interest rate a lender must honor.',
  },
  {
    title: 'Sample numbers',
    body: 'Offers, odds, and scores labeled as samples or illustrative are produced on the device from the figures you enter and from built-in sample pricing. They are for comparison.',
  },
  {
    title: 'Your information',
    body: 'You are responsible for what you type or scan. Do not enter a full Social Security number or a full card number. Payment screens ask for the last four digits only.',
  },
  {
    title: 'Hidden features',
    body: 'Peer-to-peer lending, affiliate referrals, and credit repair stay off unless their feature flags are turned on. Even then they are not a promise of funding, commissions, or a bureau filing.',
  },
  {
    title: 'Accounts you connect',
    body: 'Supabase, Sentry, OCR, and later banking or payment tools run only when you add their configuration. Those providers have their own terms.',
  },
];
