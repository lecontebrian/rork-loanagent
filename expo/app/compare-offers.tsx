import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { generateLoanOffers } from '@/mocks/loanData';
import { LoanOffer, LoanType } from '@/types';
import { useApp } from '@/contexts/AppContext';
import { EM, Glass } from '@/components/emerald';
import { Fine, OfferPanel, Page, PageHeader } from '@/components/emeraldChrome';
import { DEMO_COPY } from '@/lib/serviceMode';

export default function CompareOffersScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ type?: string; amount?: string }>();
  const { creditInfo } = useApp();
  const [offers, setOffers] = useState<LoanOffer[]>([]);
  const amount = Number(params.amount || 15000);
  const loanType = (params.type || 'personal') as LoanType;

  useEffect(() => {
    setOffers(generateLoanOffers(loanType, amount, creditInfo?.score || 720).slice(0, 3));
  }, [amount, creditInfo?.score, loanType]);

  const best = offers[0];
  const pricey = offers[offers.length - 1];
  const savings = best && pricey ? Math.max(0, Math.round(pricey.totalPayment - best.totalPayment)) : 0;

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Page>
        <PageHeader title="Compare offers" subtitle="3 sample offers side by side" onBack={() => router.back()} />
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          {offers.map((offer) => (
            <View key={offer.id} style={{ flex: 1, alignItems: 'center', padding: 10, borderRadius: 14, backgroundColor: offer.id === best?.id ? EM.accTint : 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: offer.id === best?.id ? EM.accLine : EM.line }}>
              <Text style={{ color: EM.text, fontSize: 12, fontWeight: '700', textAlign: 'center' }}>{offer.lender.name}</Text>
              <Text style={{ color: offer.id === best?.id ? EM.glow : EM.text, fontSize: 18, fontWeight: '800', marginTop: 6 }}>{offer.interestRate}%</Text>
              <Text style={{ color: EM.muted, fontSize: 11, marginTop: 2 }}>${Math.round(offer.monthlyPayment)}/mo</Text>
            </View>
          ))}
        </View>
        {offers.map((offer, index) => (
          <OfferPanel
            key={offer.id}
            name={offer.lender.name}
            initials={offer.lender.name.split(' ').slice(0, 2).map((part) => part[0]).join('').toUpperCase()}
            apr={`${offer.interestRate}%`}
            monthly={`$${Math.round(offer.monthlyPayment).toLocaleString()}`}
            term={`${offer.termMonths} mo`}
            match={`${offer.approvalLikelihood}%`}
            best={index === 0}
            cta={index === 0 ? 'Continue' : 'View details'}
            onPress={() =>
              router.push({
                pathname: '/offer-detail' as never,
                params: {
                  id: offer.id,
                  name: offer.lender.name,
                  apr: String(offer.interestRate),
                  pay: String(offer.monthlyPayment),
                  term: String(offer.termMonths),
                  match: String(offer.approvalLikelihood),
                  amount: String(offer.amount),
                  total: String(offer.totalPayment),
                  time: offer.processingTime,
                  type: offer.loanType,
                  features: offer.features.slice(0, 3).join('|'),
                },
              } as never)
            }
          />
        ))}
        {savings > 0 && best ? (
          <Glass style={{ marginTop: 14, padding: 14 }}>
            <Text style={{ color: EM.muted, fontSize: 13.5, lineHeight: 19 }}>
              {best.lender.name} costs about <Text style={{ color: EM.glow, fontWeight: '700' }}>${savings.toLocaleString()} less</Text> in total than the highest sample in this set. Illustrative.
            </Text>
          </Glass>
        ) : null}
        <Fine>{DEMO_COPY.offers}</Fine>
      </Page>
    </>
  );
}
