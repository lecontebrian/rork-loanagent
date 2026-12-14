export interface AdvisorContext {
  name?: string;
  creditScore?: number;
  annualIncome?: number;
  applications?: number;
}

export function answerFinancialQuestion(prompt: string, context: AdvisorContext): string {
  const text = prompt.toLowerCase();
  const name = context.name || 'there';
  const score = context.creditScore ?? 700;
  const income = context.annualIncome ?? 0;
  const monthly = income > 0 ? Math.round(income / 12) : 0;

  if (text.includes('credit')) {
    const next =
      score >= 740
        ? 'Your score is already in a strong range. Keep utilization under 30% and avoid new hard inquiries before you apply.'
        : score >= 670
          ? 'Paying revolving balances below 30% of their limits and turning on autopay are the fastest ways to move this score up.'
          : 'Start with on-time payments and a utilization drop. A secured card or becoming an authorized user can add positive history.';
    return `Hi ${name}. Your on-file score is ${score}. ${next} This answer is generated on this device. A hosted coach is available once EXPO_PUBLIC_RORK_API_BASE_URL is set.`;
  }

  if (text.includes('budget') || text.includes('spend')) {
    if (monthly <= 0) {
      return 'Add your annual income in Profile so I can split a monthly budget. A practical start is 50% needs, 30% wants, and 20% savings and extra debt payments.';
    }
    const needs = Math.round(monthly * 0.5);
    const wants = Math.round(monthly * 0.3);
    const save = monthly - needs - wants;
    return `Based on about $${monthly.toLocaleString()} a month, a working budget is $${needs.toLocaleString()} for needs, $${wants.toLocaleString()} for wants, and $${save.toLocaleString()} for savings and debt. Track it in Budget Tracker and I will use those transactions next time.`;
  }

  if (text.includes('debt') || text.includes('payoff') || text.includes('consolidat')) {
    return `Pay the minimum on every account, then put extra money toward the highest interest rate first. If your credit score (${score}) can qualify for a lower rate, compare a consolidation offer in Loan Offers before opening a new account.`;
  }

  if (text.includes('dti') || text.includes('debt-to-income') || text.includes('income')) {
    return monthly > 0
      ? `Debt-to-income is your monthly debt payments divided by $${monthly.toLocaleString()} of gross monthly income. Most lenders want that under 36%, and many prefer to stay under 43% after the new loan payment.`
      : 'Debt-to-income is monthly debt payments divided by gross monthly income. Lenders usually want it under 36% before the new loan, and under 43% after.';
  }

  if (text.includes('loan') || text.includes('eligib') || text.includes('rate')) {
    const band = score >= 740 ? 'the best advertised rates' : score >= 670 ? 'most prime offers' : 'credit-builder and secured options first';
    return `With a score of ${score}, you are most likely to see ${band}. Use the Loan Simulator to test amount and term, then compare live sample offers. Approval is still the lender's decision.`;
  }

  return `I can help with credit, budgets, debt payoff, and loan fit, ${name}. Your score on file is ${score}${monthly > 0 ? ` and monthly income is about $${monthly.toLocaleString()}` : ''}. Ask a specific question, or open Learning for a short lesson. This coach runs on device until a hosted agent URL is configured.`;
}

export function supportReply(message: string): string {
  const text = message.toLowerCase();
  if (text.includes('password') || text.includes('login') || text.includes('face')) {
    return 'You can update your device passcode, Face ID toggle, and SMS verification under Settings → Security & Privacy. Those controls stay on this device.';
  }
  if (text.includes('loan') || text.includes('application') || text.includes('offer')) {
    return 'Open Dashboard to see applications, or Loan Offers to compare rates. Submitted applications are saved on this device and show as “submitted” until a lender reviews them.';
  }
  if (text.includes('payment') || text.includes('card') || text.includes('bank') || text.includes('wallet')) {
    return 'Bank linking, credit bureaus, and cards are managed in Settings → Connected Accounts. Without Plaid, Experian, or Stripe keys, the app stores a clearly labeled demo connection locally and does not move money.';
  }
  if (text.includes('premium') || text.includes('subscription') || text.includes('token')) {
    return 'Premium and token balances are stored on this device for now. App Store billing needs a store setup and a payments key before real charges can happen.';
  }
  if (text.includes('delete') || text.includes('data') || text.includes('export')) {
    return 'Settings → Data & Storage can export a JSON copy, back up on this device, or clear history. Logout also resets the local profile.';
  }
  return 'Thanks — I saved this in your support thread on this device. A person will only see it after a support inbox is connected (EXPO_PUBLIC_SUPPORT_EMAIL). Meanwhile I can point you to loans, payments, security, or your data export.';
}
