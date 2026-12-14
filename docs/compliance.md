# Compliance checklist

Loan Agent is a comparison and record-keeping workspace. It is not a lender. The items below are the setup Brian still has to complete with counsel before the app takes a real application, pulls credit, or moves money. Nothing here is legal advice.

## GLBA (privacy of financial information)

- [ ] Publish the in-app privacy notice (Settings → Terms & Policies) at a public URL the stores can link to.
- [ ] Name the categories actually collected: profile details, last 4 of SSN, documents the person scans, budget entries, and optional crash reports.
- [ ] Do not collect a full Social Security number or a full card number in this build.
- [ ] Keep Supabase row-level security on `profiles` and `consent_events`.
- [ ] Turn on encryption at rest in the Supabase project and restrict who can open the dashboard.

## FCRA permissible purpose

- [ ] A soft pull requires a permissible purpose. The adapter in `expo/lib/credit/bureau.ts` only sends `prequalification`, and only after a consent event is stored.
- [ ] Do not show a score the bureau did not return. The demo adapter returns `score: null`.
- [ ] Give the person the bureau's own disclosure before a live pull.
- [ ] Sign a bureau or aggregator agreement (Experian, Equifax, TransUnion, Array, or Bloom) before setting `EXPO_PUBLIC_CREDIT_BUREAU_URL`.

## ECOA / adverse action

- [ ] If a marketplace or lender declines someone, the adverse-action notice has to come from that creditor, not from Loan Agent.
- [ ] Sample "odds" on the simulator are estimates from the person's own inputs. They are not a credit decision.
- [ ] Do not let a model approve or deny a loan. The rules engine only flags DTI and LTV for a human to read.

## TILA disclosures

- [ ] Before a real loan, the creditor must show amount financed, finance charge, APR, total of payments, and payment schedule.
- [ ] The in-app offer text is a sample amortization, not a TILA disclosure.
- [ ] Replace the sample disclosure screen with the creditor's figures before any contract is signed.

## State licensing

- [ ] Loan Agent does not need a lender license while it only shows estimates and does not take applications for itself.
- [ ] Referring leads to a marketplace can be brokering in some states. Confirm licensing, or use a marketplace that holds the license, before `EXPO_PUBLIC_LENDER_MARKETPLACE_URL` is set.
- [ ] Credit-repair marketing is off unless `EXPO_PUBLIC_FEATURE_CREDIT_REPAIR=true`, and even then it does not file disputes.

## Data retention and deletion

- [ ] Settings → Clear All Data removes the on-device copy.
- [ ] Add a delete-account action that removes the Supabase `profiles` row, `consent_events`, and storage objects for that user. The row-level delete policy is already in `001_profiles.sql`.
- [ ] Decide how long consent events are kept. The table does not expire them automatically.
- [ ] Crash reports follow the Sentry project's retention once a DSN is set. With no DSN, none are sent.

## Consent logging

- [x] The app writes a consent event on this device when the person acknowledges that Loan Agent is not the lender, and when they submit a marketplace lead.
- [x] If Supabase is configured and the person is signed in, the same event is inserted into `consent_events` (see `002_consent.sql`).
- [ ] Review the stored statement text with counsel before a live bureau pull or live lead goes out.
