export type SubscriptionTier = 'basic' | 'plus' | 'pro';

export const TIER_CONFIG = {
  basic: {
    name: 'Basic',
    tagline: '',
    price: 0,
    displayPrice: '$0',
    period: 'month',
    tokens: 5,
    tokensRefill: 0,
    description: '$0 per month',
    trialDays: 0,
    features: [
      'No risk: Try the app with 5 free tokens to test advanced features.',
      'Access to core tools: view loans, simple comparisons, and basic tracking.',
      'Great for first-time users who just want to see how the app works.',
    ],
    limitations: [
      'Expanded features',
      'No advanced alerts, P2P tools, or priority support',
    ],
    pros: [
      'No risk: Try the app with 5 free tokens to test advanced features.',
      'Access to core tools: view loans, simple comparisons, and basic tracking.',
      'Great for first-time users who just want to see how the app works.',
    ],
    cons: [
      'Expanded features',
      'No advanced alerts, P2P tools, or priority support',
    ],
    whyChoose: 'You want to try the app and use the core comparison and tracking tools.',
    cta: '$0 per month.',
    postTrialPrice: 0,
  },
  plus: {
    name: 'Plus',
    tagline: 'POPULAR',
    price: 19.99,
    displayPrice: '$19.99',
    period: 'month',
    tokens: 20,
    tokensRefill: 20,
    description: '$19.99 per month',
    features: [
      '24/7 support security',
      'Monthly token refill (20 tokens/month) so you can keep running smart checks.',
      '"What-if" simulations: see how changing term, payment, or paying extra affects your total cost.',
      'Limited P2P and deal review.',
      'Premium support',
    ],
    limitations: [
      'AI integration',
    ],
    pros: [
      '24/7 support security',
      'Monthly token refill (20 tokens/month) so you can keep running smart checks.',
      '"What-if" simulations: see how changing term, payment, or paying extra affects your total cost.',
      'Limited P2P and deal review.',
      'Premium support',
    ],
    cons: [
      'AI integration',
    ],
    whyChoose: 'You want a monthly token refill, what-if simulations, and premium support.',
    cta: '$19.99 per month.',
  },
  pro: {
    name: 'Pro',
    tagline: '',
    price: 29.99,
    displayPrice: '$29.99',
    period: 'month',
    tokens: 80,
    tokensRefill: 80,
    description: '$29.99 per month',
    features: [
      'Large monthly token refill (80 tokens/month).',
      'All Plus features, with much higher limits on comparisons, what-ifs, and refinance options.',
      'More P2P and deal review actions each month, including multiple loan requests and more reviews.',
      'Extra tools for multiple cars, properties, or business financing in one account.',
      'Priority support and faster responses.',
    ],
    limitations: [],
    pros: [
      'Large monthly token refill (80 tokens/month).',
      'All Plus features, with much higher limits on comparisons, what-ifs, and refinance options.',
      'More P2P and deal review actions each month, including multiple loan requests and more reviews.',
      'Extra tools for multiple cars, properties, or business financing in one account.',
      'Priority support and faster responses.',
    ],
    cons: [],
    whyChoose: 'You want the higher token refill, higher limits, and priority support.',
    cta: '$29.99 per month.',
  },
} as const;

export const PREMIUM_PRICING = {
  monthly: {
    price: 19.99,
    displayPrice: '$19.99',
    period: 'month',
    periodShort: 'mo',
  },
} as const;

export const TOKEN_ACTIONS = {
  deepComparison: {
    name: 'Deep Loan Comparison',
    cost: 1,
    description: 'See total cost, payoff dates, and hidden fees',
  },
  whatIfSimulation: {
    name: 'What-If Simulation',
    cost: 1,
    description: 'Test changes to terms, payments, or payoff strategies',
  },
  refinanceScan: {
    name: 'Refinance Scan',
    cost: 1,
    description: 'Scan for better rates across all your loans',
  },
  p2pRequest: {
    name: 'P2P Loan Request',
    cost: 1,
    description: 'Request peer-to-peer loan from marketplace',
  },
} as const;

export function getTierName(tier: SubscriptionTier): string {
  return TIER_CONFIG[tier].name;
}

export function getTierTokens(tier: SubscriptionTier): number {
  return TIER_CONFIG[tier].tokens;
}

export function getTierPrice(tier: SubscriptionTier): number {
  return TIER_CONFIG[tier].price;
}

export function getNextTier(currentTier: SubscriptionTier): SubscriptionTier | null {
  if (currentTier === 'basic') return 'plus';
  if (currentTier === 'plus') return 'pro';
  return null;
}

export function canPerformAction(tokens: number, actionCost: number = 1): boolean {
  return tokens >= actionCost;
}

export const PREMIUM_FEATURES = {
  core: [
    {
      title: 'Deeper Loan Analysis',
      description: 'See the full picture: lifetime cost, payoff dates, and hidden fees',
    },
    {
      title: 'What-If Simulations',
      description: 'Test changes to income, payoff speed, and refinance timing',
    },
    {
      title: 'Refinance Alerts',
      description: 'Auto-scan daily and get notified when we find better rates',
    },
    {
      title: 'Concierge Support',
      description: 'Priority email + in-app help with real financial advisors',
    },
    {
      title: 'Unlimited Comparisons',
      description: 'Side-by-side view for as many loans as you want',
    },
  ],
  comparison: [
    'Unlimited side-by-side comparisons',
    'Smart highlight of lowest lifetime cost',
    'Export-ready summary PDFs for advisors',
  ],
  simulation: [
    'Unlimited what-if scenarios',
    'AI insights on payoff timeline',
    'Auto alerts when scenario becomes viable',
  ],
  alerts: [
    'Daily Experian + lender scans',
    'Push alerts when savings > $50/mo',
    'Concierge review before notifying',
  ],
} as const;
