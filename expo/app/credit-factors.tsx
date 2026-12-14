import { Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useApp } from '@/contexts/AppContext';
import { EM, EmeraldRing, Glass } from '@/components/emerald';
import { Fine, Page, PageHeader, ProgressBar } from '@/components/emeraldChrome';
import { DEMO_COPY } from '@/lib/serviceMode';

const FACTOR_META = [
  { key: 'paymentHistory', title: 'Payment history', impact: '35%' },
  { key: 'creditUtilization', title: 'Credit utilization', impact: '30%' },
  { key: 'creditAge', title: 'Credit age', impact: '15%' },
  { key: 'newCredit', title: 'Hard inquiries', impact: '10%' },
  { key: 'creditMix', title: 'Credit mix', impact: '10%' },
] as const;

export default function CreditFactorsScreen() {
  const router = useRouter();
  const { creditInfo } = useApp();
  const factors = creditInfo?.factors;

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Page tab="credit">
        <PageHeader title="Score factors" subtitle="What’s helping or hurting" onBack={() => router.back()} />
        {(factors ? FACTOR_META : []).map((factor) => {
          const value = factors?.[factor.key] ?? 0;
          const fair = value < 60;
          return (
            <Glass key={factor.key} style={{ marginTop: 10, padding: 14 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: EM.text, fontSize: 14.5, fontWeight: '600' }}>{factor.title}</Text>
                  <Text style={{ color: EM.muted, fontSize: 12, marginTop: 2 }}>Impact: {factor.impact} of score</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ color: EM.text, fontSize: 18, fontWeight: '800' }}>{value}%</Text>
                  <Text style={{ color: fair ? '#FF5C6C' : EM.glow, fontSize: 11.5, fontWeight: '700' }}>{fair ? 'Fair' : value >= 85 ? 'Excellent' : 'Good'}</Text>
                </View>
              </View>
              <View style={{ marginTop: 10 }}>
                <ProgressBar pct={value} />
              </View>
            </Glass>
          );
        })}
        {creditInfo ? (
          <Glass style={{ marginTop: 16, padding: 16, alignItems: 'center', borderColor: EM.accLine }}>
            <Text style={{ color: EM.text, fontSize: 16, fontWeight: '700', alignSelf: 'flex-start' }}>Overall</Text>
            <EmeraldRing score={creditInfo.score} size={160} />
            <Text style={{ color: EM.muted, fontSize: 13, lineHeight: 18, marginTop: 8 }}>Letting recent inquiries age and keeping balances under 30% are the highest-impact moves in this sample.</Text>
          </Glass>
        ) : (
          <Text style={{ color: EM.muted, marginTop: 20 }}>No score factors are stored on this device yet.</Text>
        )}
        <Fine>{DEMO_COPY.score}</Fine>
      </Page>
    </>
  );
}
