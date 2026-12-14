export interface OfferFacts {
  amount: number;
  interestRate: number;
  termMonths: number;
  monthlyPayment: number;
  totalPayment: number;
}

export interface OfferExplanation {
  monthly: string;
  interest: string;
  betterRate: string[];
}

function money(amount: number): string {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

/** Plain-language reading of a sample offer. The numbers come from the offer, not a model. */
export function explainOffer(offer: OfferFacts, creditScore: number): OfferExplanation {
  const interest = Math.max(0, offer.totalPayment - offer.amount);
  const tips: string[] = [];

  if (creditScore < 700) {
    tips.push('The sample rate steps down once the score you enter reaches 700, and again at 750.');
  } else if (creditScore < 750) {
    tips.push('The sample rate steps down again once the score you enter reaches 750.');
  } else {
    tips.push('This score already sits in the strongest sample band. A lender can still choose a different price.');
  }

  if (offer.termMonths > 36) {
    tips.push('A shorter term usually raises the monthly payment and cuts the interest.');
  }

  if (offer.amount >= 5000) {
    tips.push('Borrowing a smaller amount lowers both the payment and the interest.');
  }

  return {
    monthly: `About ${money(offer.monthlyPayment)} a month for ${offer.termMonths} months.`,
    interest: `About ${money(interest)} in interest on top of the ${money(offer.amount)} borrowed, if this sample rate lasted the whole term.`,
    betterRate: tips,
  };
}

export function oddsImprovements(input: {
  creditScore: number;
  loanAmount: number;
  monthlyPayment: number;
  monthlyIncome: number;
}): string[] {
  const tips: string[] = [];
  if (input.creditScore < 750) {
    tips.push('Try a higher score in the simulator. Sample pricing uses 650, 700, and 750 as the steps.');
  }
  if (input.monthlyIncome > 0 && input.monthlyPayment > input.monthlyIncome * 0.15) {
    tips.push('The sample payment is more than 15% of monthly income. A smaller amount brings that share down.');
  }
  if (input.loanAmount > 10000) {
    tips.push('Cut the loan amount and run the simulator again to see the new payment and illustrative odds.');
  }
  if (tips.length === 0) {
    tips.push('These inputs already sit in the stronger sample band. Compare the interest in dollars on the offer screen.');
  }
  return tips;
}
