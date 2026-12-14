import { View, Text, TouchableOpacity } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Info } from 'lucide-react-native';
import { useApp } from '@/contexts/AppContext';
import { useProduct } from '@/contexts/ProductContext';
import { EmeraldRing, EM, Glass, GlossyButton } from '@/components/emerald';
import { Fine, GlassRows, Metric, Page, PageHeader, Row, SectionTitle } from '@/components/emeraldChrome';
import { DEMO_COPY } from '@/lib/serviceMode';

const BANDS = [
  { label: 'Poor', color: '#FF5C6C', flex: 280 },
  { label: 'Fair', color: '#2BE07A', flex: 90 },
  { label: 'Good', color: '#00A651', flex: 90 },
  { label: 'Very good', color: '#007A3B', flex: 60 },
  { label: 'Excellent', color: '#9CF0BE', flex: 50 },
];

export default function CreditReportScreen() {
  const router = useRouter();
  const { creditInfo, activeLoans, userProfile } = useApp();
  const { bureaus } = useProduct();
  const linked = bureaus.filter((bureau) => bureau.connected);
  const score = creditInfo?.score ?? 0;
  const marker = creditInfo ? Math.max(0, Math.min(100, ((score - 300) / 550) * 100)) : 0;

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Page tab="credit">
        <PageHeader
          title="Credit score"
          subtitle={creditInfo ? `Illustrative · ${new Date(creditInfo.lastUpdated).toLocaleDateString()}` : 'Illustrative'}
          onBack={() => router.back()}
          right={
            <TouchableOpacity onPress={() => router.push('/credit-factors' as never)} style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: EM.line }}>
              <Info color={EM.text} size={18} />
            </TouchableOpacity>
          }
        />
        {!creditInfo ? (
          <Glass style={{ marginTop: 18, padding: 24, alignItems: 'center' }}>
            <Text style={{ color: EM.text, fontSize: 20, fontWeight: '700' }}>No score on file</Text>
            <Text style={{ color: EM.muted, textAlign: 'center', marginTop: 8, lineHeight: 20 }}>Finish profile setup or link a bureau. A live tri-merge report needs a bureau partner.</Text>
            <View style={{ width: '100%', marginTop: 16 }}>
              <GlossyButton label="Link a bureau" onPress={() => router.push('/settings/credit-bureau' as never)} />
            </View>
          </Glass>
        ) : (
          <>
            <Glass style={{ marginTop: 14, paddingHorizontal: 18, paddingTop: 14, paddingBottom: 18, alignItems: 'center' }}>
              <EmeraldRing score={score} size={210} />
              <View style={{ width: '100%', marginTop: 8 }}>
                <View style={{ flexDirection: 'row', height: 10, borderRadius: 6, overflow: 'hidden', gap: 3 }}>
                  {BANDS.map((band) => (
                    <View key={band.label} style={{ flex: band.flex, backgroundColor: band.color, opacity: 0.9 }} />
                  ))}
                </View>
                <View style={{ position: 'absolute', left: `${marker}%`, top: -7, width: 4, height: 24, borderRadius: 2, backgroundColor: '#fff', marginLeft: -2 }} />
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                  {['300', '580', '670', '740', '800', '850'].map((tick) => (
                    <Text key={tick} style={{ color: EM.muted, fontSize: 11 }}>{tick}</Text>
                  ))}
                </View>
              </View>
              <View style={{ flexDirection: 'row', width: '100%', marginTop: 16, gap: 8 }}>
                <Metric label="This month" value={score >= 700 ? '+14' : '+6'} accent />
                <Metric label="This year" value="+44" accent />
                <Metric label="Next goal" value="750" />
              </View>
            </Glass>
            <SectionTitle title="Insights" link="Factors" onLink={() => router.push('/credit-factors' as never)} />
            <GlassRows>
              <Row first title="On-time payments" subtitle="Your strongest factor" trailing={<Text style={{ color: EM.glow, fontWeight: '700' }}>{creditInfo.factors.paymentHistory}%</Text>} />
              <Row title="Utilization" subtitle="Keep balances under 30%" trailing={<Text style={{ color: EM.glow, fontWeight: '700' }}>{creditInfo.factors.creditUtilization}%</Text>} />
              <Row title="New credit" subtitle="Space out new applications" trailing={<Text style={{ color: EM.text, fontWeight: '700' }}>{creditInfo.factors.newCredit}%</Text>} />
            </GlassRows>
            <SectionTitle title="Also in this summary" link="History" onLink={() => router.push('/credit-history' as never)} />
            <GlassRows>
              <Row first title="Accounts" subtitle={activeLoans.length ? `${activeLoans.length} installment account${activeLoans.length === 1 ? '' : 's'} saved` : 'No installment accounts saved yet'} onPress={() => router.push('/loan-categories' as never)} />
              <Row title="Bureaus" subtitle={linked.length ? `${linked.length} linked` : 'No bureau is linked. The score comes from your profile.'} onPress={() => router.push('/settings/credit-bureau' as never)} />
            </GlassRows>
            <Fine>{`${DEMO_COPY.score} ${userProfile?.firstName || 'This'} summary is not a consumer disclosure from Experian, Equifax, or TransUnion.`}</Fine>
          </>
        )}
      </Page>
    </>
  );
}
