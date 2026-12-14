import type { CreditInfo, UserProfile } from '@/types';

const REVIEW_KEY = 'loanagent-review';

export function isReviewMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('review') === '1') {
      window.sessionStorage.setItem(REVIEW_KEY, '1');
      return true;
    }
    return window.sessionStorage.getItem(REVIEW_KEY) === '1';
  } catch {
    return false;
  }
}

export const reviewProfile: UserProfile = {
  id: 'review-profile',
  firstName: 'Jordan',
  lastName: 'Lee',
  email: 'jordan.lee@example.com',
  phone: '5550100',
  dateOfBirth: '1992-04-12',
  address: {
    street: '1 Market Street',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94105',
  },
  employment: {
    status: 'employed',
    employer: 'Northwind',
    annualIncome: 86000,
    monthsEmployed: 36,
  },
  faceVerified: true,
  idVerified: true,
};

export const reviewCredit: CreditInfo = {
  score: 712,
  rating: 'good',
  lastUpdated: new Date().toISOString(),
  factors: {
    paymentHistory: 98,
    creditUtilization: 24,
    creditAge: 72,
    creditMix: 80,
    newCredit: 90,
  },
};
