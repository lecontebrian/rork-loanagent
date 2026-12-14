import { Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { EM, Glass, GlossyButton } from '@/components/emerald';
import { Fine, Page, PageHeader } from '@/components/emeraldChrome';

export default function OfferDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id?: string;
    name?: string;
    apr?: string;
    pay?: string;
    term?: string;
    match?: string;
    amount?: string;
    total?: string;
    time?: string;
    type?: string;
    features?: string;
  }>();
  const name = params.name || 'Sample lender';
  const apr = Number(params.apr || 0);
  const pay = Number(params.pay || 0);
  const term = Number(params.term || 0);
  const amount = Number(params.amount || 0);
  const total = Number(params.total || 0);
  const interest = Math.max(0, total - amount);
  const initials = name.split(' ').slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  const features = (params.features || 'Lowest sample APR|No extra app fee|Payment uses your entered numbers').split('|').filter(Boolean);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Page>
        <PageHeader
          title="Offer details"
          subtitle={name}
          onBack={() => router.back()}
          right={
            <Text onPress={() => router.push({ pathname: '/compare-offers' as never, params: { type: params.type || 'personal', amount: String(amount || 12000) } } as never)} style={{ color: EM.glow, fontWeight: '700' }}>
              Compare
            </Text>
          }
        />
        <Glass style={{ marginTop: 14, padding: 16, borderColor: EM.green, borderWidth: 1.5 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0e1c1a', borderWidth: 1, borderColor: EM.line }}>
              <Text style={{ color: '#E6FFF5', fontWeight: '800' }}>{initials}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: EM.text, fontSize: 16, fontWeight: '700' }}>{name}</Text>
              <Text style={{ color: EM.muted, fontSize: 12, marginTop: 2 }}>{params.type || 'Personal'} loan · sample</Text>
            </View>
            <View style={{ backgroundColor: EM.accTint, borderColor: EM.accLine, borderWidth: 1, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4 }}>
              <Text style={{ color: '#9CF0BE', fontSize: 10.5, fontWeight: '700' }}>★ {params.match || '—'}%</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
            {[
              ['APR', `${apr}%`],
              ['Monthly', `$${Math.round(pay).toLocaleString()}`],
              ['Term', `${term} mo`],
            ].map(([label, value]) => (
              <View key={label} style={{ flex: 1, padding: 12, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.04)' }}>
                <Text style={{ color: EM.muted, fontSize: 10.5, fontWeight: '600', letterSpacing: 0.6 }}>{label}</Text>
                <Text style={{ color: EM.text, fontSize: 20, fontWeight: '800', marginTop: 3 }}>{value}</Text>
              </View>
            ))}
          </View>
        </Glass>
        <Glass style={{ marginTop: 12, paddingHorizontal: 16, paddingBottom: 6 }}>
          <Text style={{ color: EM.muted, fontSize: 11, letterSpacing: 1.4, fontWeight: '600', paddingTop: 12 }}>LOAN BREAKDOWN</Text>
          {[
            ['Loan amount', `$${amount.toLocaleString()}`],
            ['Interest rate', `${apr}% sample`],
            ['Total interest', `$${Math.round(interest).toLocaleString()}`],
            ['Total repayment', `$${Math.round(total).toLocaleString()}`],
            ['Funding time', params.time || 'Shown by the lender'],
          ].map(([label, value]) => (
            <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.07)' }}>
              <Text style={{ color: EM.muted, fontSize: 13.5 }}>{label}</Text>
              <Text style={{ color: EM.text, fontWeight: '700' }}>{value}</Text>
            </View>
          ))}
        </Glass>
        <Glass style={{ marginTop: 12, padding: 16 }}>
          <Text style={{ color: EM.text, fontWeight: '700' }}>Why this matched</Text>
          {features.map((feature) => (
            <Text key={feature} style={{ color: EM.muted, marginTop: 10, fontSize: 13.5 }}>✓  {feature}</Text>
          ))}
        </Glass>
        <View style={{ marginTop: 16 }}>
          <GlossyButton
            label="Continue with sample →"
            onPress={() => router.push(`/application/questionnaire?offerId=${params.id || ''}` as never)}
          />
        </View>
        <Fine>Illustrative offer from the sample set already in the app. Not a commitment to lend.</Fine>
      </Page>
    </>
  );
}
