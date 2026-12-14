export interface FaqItem {
  question: string;
  answer: string;
}

export interface GuideItem {
  title: string;
  summary: string;
  body: string;
}

export interface TutorialItem {
  title: string;
  minutes: number;
  steps: string[];
}

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  body: string;
}

export const faqs: FaqItem[] = [
  {
    question: 'Is Loan Agent a lender?',
    answer:
      'No. Loan Agent helps you compare loan options, estimate payments, and organize an application. A lender still makes the credit decision and sets the final rate.',
  },
  {
    question: 'Where is my data stored?',
    answer:
      'Profile, budget, documents, and applications are saved on this device. Export or delete them anytime in Settings → Data & Storage. Live bank, bureau, and card connections stay off until their API keys are added.',
  },
  {
    question: 'Why do some connections say demo?',
    answer:
      'Bank linking needs a Plaid client id, credit pulls need a bureau partner id, and card charges need a Stripe publishable key. Until those are set, the app keeps a local sample connection so the rest of the product still works.',
  },
  {
    question: 'How are loan offers calculated?',
    answer:
      'Offers use your amount, term, and credit score with sample lender pricing stored in the app. They are estimates for comparison, not a commitment to lend.',
  },
  {
    question: 'What does Premium change?',
    answer:
      'Premium unlocks deeper comparisons, what-if simulations, and extra analysis tokens on this device. Store billing is not connected, so upgrading here does not charge a card.',
  },
  {
    question: 'How do I dispute a credit item?',
    answer:
      'Credit Repair explains the Nationwide Credit flow. Filing with Experian, Equifax, or TransUnion still happens with that bureau. Connecting a bureau in Settings only records the link locally until a partner id is configured.',
  },
  {
    question: 'Can I use the P2P wallet with real money?',
    answer:
      'The wallet tracks demo balances and shows processor and app fees before you confirm. It does not send ACH or card payments until a payments provider is configured.',
  },
  {
    question: 'How do I reset the app?',
    answer:
      'Settings → Log Out clears the on-device profile and returns you to onboarding. Clear All Data does the same and removes applications.',
  },
];

export const guides: GuideItem[] = [
  {
    title: 'Find a loan',
    summary: 'From the dashboard to an offer you can apply for.',
    body: 'Start on the dashboard and open Loan Categories. Pick a type and amount, then review offers sorted by rate and approval odds. Open an offer to see the payment, total cost, and fees. Apply starts the questionnaire, disclosures, signature, and a saved application.',
  },
  {
    title: 'Run the loan agent',
    summary: 'On-device underwriting with a stage-by-stage log.',
    body: 'Loan Agent asks for income, housing, debts, and the amount you want. Run Analysis walks extraction, rules, and a risk result without calling a bureau. Paste paystub text if you have it. The log explains each stage. Nothing is sent to a lender.',
  },
  {
    title: 'Track a budget',
    summary: 'Categories, transactions, and alerts.',
    body: 'Budget Tracker starts with sample categories you can edit. Add income or an expense from the menu. Spending updates the category bar. Set an alert threshold so the app warns you when a category crosses it. Export shares a text report.',
  },
  {
    title: 'Store documents',
    summary: 'IDs, paystubs, and loan files on this device.',
    body: 'Document Vault keeps names, types, and file references. Upload from your photo library or add a record manually. Search filters by name. View, share, and delete work on each card. Vault security can hide previews until you choose to show them.',
  },
  {
    title: 'Compare a refinance',
    summary: 'Current loan, goal, and estimated offers.',
    body: 'The refinance flow asks for the current balance, rate, payment, credit situation, and what you want to change. Offers estimate a new payment. Saving money still depends on a real lender quote.',
  },
];

export const tutorials: TutorialItem[] = [
  {
    title: 'Create your profile',
    minutes: 3,
    steps: [
      'Open the app and continue past the welcome screens.',
      'Enter your name, email, and phone, or continue with a demo profile.',
      'Add income and employment on the next screen.',
      'Optionally link a demo bank or credit profile.',
      'Land on the dashboard and confirm your name in Settings.',
    ],
  },
  {
    title: 'Simulate a payment',
    minutes: 4,
    steps: [
      'Open All Features and choose Loan Simulator.',
      'Set income, score, debts, and the loan amount.',
      'Run the simulation and read the approval estimate.',
      'Save it from the menu, then open History to reload it.',
      'Share the result if you want a copy outside the app.',
    ],
  },
  {
    title: 'File a practice application',
    minutes: 6,
    steps: [
      'Choose a loan category and an offer.',
      'Complete employment, finances, and references.',
      'Accept the disclosures and sign on the canvas.',
      'Review the summary, then submit.',
      'Return to the dashboard. The application is stored on this device with status Submitted.',
    ],
  },
  {
    title: 'Set a credit goal',
    minutes: 3,
    steps: [
      'Open Credit Builder from All Features.',
      'Choose Add Custom Goal.',
      'Name the goal and enter the current and target numbers.',
      'Tap the goal later to update progress.',
      'Open Credit Report to see the factors behind the score on file.',
    ],
  },
];

export const lessons: Lesson[] = [
  {
    id: 'utilization',
    title: 'Credit utilization',
    minutes: 4,
    body: 'Utilization is the percentage of revolving credit you are using. A balance of $300 on a $1,000 limit is 30%. Card issuers often report the statement balance, so paying before the statement date can lower the number that reaches the bureaus. Under 30% is a common target, and under 10% is stronger. Do not close your oldest card just to “tidy up” — age of credit matters too.',
  },
  {
    id: 'dti',
    title: 'Debt-to-income',
    minutes: 4,
    body: 'Lenders add up the minimum payments on the debts they count, then divide by gross monthly income. A $500 car payment and $200 in card minimums against $4,000 of income is 17.5% before the new loan. Add the new payment and many personal-loan programs want the total at or below 43%. Lowering a payment, raising documented income, or choosing a smaller loan are the three levers.',
  },
  {
    id: 'apr',
    title: 'APR versus interest rate',
    minutes: 3,
    body: 'The interest rate is the cost of borrowing the principal. APR folds in certain fees so you can compare offers that are structured differently. A lower rate with a large origination fee can cost more than a slightly higher rate with no fee. Always look at monthly payment, total of payments, and APR together. The fee breakdown in this app separates processor fees from the app fee.',
  },
  {
    id: 'emergency',
    title: 'An emergency buffer',
    minutes: 3,
    body: 'A small cash buffer keeps a surprise expense from becoming a new high-interest balance. One month of must-pay bills is a useful first target if three to six months feels out of reach. Automate a transfer on payday into a separate account. In Budget Tracker, treat that transfer as a savings category rather than leftover money.',
  },
  {
    id: 'offers',
    title: 'How to read an offer',
    minutes: 5,
    body: 'Check the amount, term, APR, monthly payment, and total of payments. A longer term lowers the payment and raises the total interest. Approval odds in this app are an estimate from the score and profile you entered, not a promise. Pre-qualification, when a lender offers it, should use a soft pull. A full application can be a hard inquiry.',
  },
];
