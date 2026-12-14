import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import colors from '@/constants/colors';
import { useApp } from '@/contexts/AppContext';
import { useProduct } from '@/contexts/ProductContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DemoNotice from '@/components/DemoNotice';
import { DEMO_COPY } from '@/lib/serviceMode';
import { EmeraldRing, TabBar } from '@/components/emerald';

export default function CreditReportScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { creditInfo, activeLoans, userProfile } = useApp();
  const { bureaus } = useProduct();
  const linked = bureaus.filter((bureau) => bureau.connected);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
            <ArrowLeft color={colors.text} size={24} strokeWidth={2} />
          </TouchableOpacity>
          <View style={{ alignItems: 'center' }}>
            <Text style={styles.headerTitle}>Credit Report</Text>
            <Text style={styles.headerSubtitle}>On-device summary</Text>
          </View>
          <View style={{ width: 44 }} />
        </View>
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 120 }]}>
          <DemoNotice message={DEMO_COPY.score} />
          {!creditInfo ? (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No score on file</Text>
              <Text style={styles.emptyBody}>
                Finish profile setup or link a bureau. A live tri-merge report needs a bureau partner id.
              </Text>
              <TouchableOpacity style={styles.cta} onPress={() => router.push('/settings/credit-bureau' as never)}>
                <Text style={styles.ctaText}>Link a bureau</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={styles.scoreCard}>
                <Text style={styles.scoreLabel}>{userProfile?.firstName || 'Your'} score</Text>
                <EmeraldRing score={creditInfo.score} size={210} />
                <Text style={styles.scoreMeta}>{creditInfo.rating.toUpperCase()} · Updated {new Date(creditInfo.lastUpdated).toLocaleDateString()}</Text>
                <View style={{ flexDirection: 'row', gap: 16, marginTop: 8 }}>
                  <TouchableOpacity onPress={() => router.push('/credit-factors' as never)}>
                    <Text style={{ color: colors.primaryLight, fontWeight: '700' }}>Factors</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => router.push('/credit-history' as never)}>
                    <Text style={{ color: colors.primaryLight, fontWeight: '700' }}>History</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <Text style={styles.section}>Factors</Text>
              {Object.entries(creditInfo.factors).map(([key, value]) => (
                <View key={key} style={styles.row}>
                  <Text style={styles.rowLabel}>{labelFor(key)}</Text>
                  <Text style={styles.rowValue}>{value}%</Text>
                </View>
              ))}
              <Text style={styles.section}>Accounts in the app</Text>
              {activeLoans.length === 0 ? (
                <Text style={styles.muted}>No installment accounts saved yet.</Text>
              ) : activeLoans.map((loan) => (
                <View key={loan.id} style={styles.row}>
                  <View>
                    <Text style={styles.rowLabel}>{loan.lender.name}</Text>
                    <Text style={styles.muted}>{loan.loanType} · {loan.interestRate}% APR</Text>
                  </View>
                  <Text style={styles.rowValue}>${loan.currentBalance.toLocaleString()}</Text>
                </View>
              ))}
              <Text style={styles.section}>Bureaus</Text>
              {linked.length === 0 ? (
                <Text style={styles.muted}>No bureau is linked. The score above comes from your profile.</Text>
              ) : linked.map((bureau) => (
                <View key={bureau.id} style={styles.row}>
                  <Text style={styles.rowLabel}>{bureau.name}</Text>
                  <Text style={styles.rowValue}>{bureau.score ?? creditInfo.score}</Text>
                </View>
              ))}
              <Text style={styles.disclaimer}>
                This is a summary of data stored in Loan Agent. It is not a consumer disclosure from Experian, Equifax, or TransUnion.
              </Text>
            </>
          )}
        </ScrollView>
        <TabBar active="credit" />
      </View>
    </>
  );
}

function labelFor(key: string) {
  const labels: Record<string, string> = {
    paymentHistory: 'Payment history',
    creditUtilization: 'Credit utilization',
    creditAge: 'Credit age',
    creditMix: 'Credit mix',
    newCredit: 'New credit',
  };
  return labels[key] || key;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  headerSubtitle: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  content: { padding: 20, gap: 10, paddingBottom: 40 },
  scoreCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 8,
  },
  scoreLabel: { color: colors.textSecondary, fontSize: 14 },
  score: { color: colors.text, fontSize: 56, fontWeight: '800', letterSpacing: -1 },
  scoreMeta: { color: colors.primary, fontWeight: '600' },
  section: { color: colors.textSecondary, fontSize: 13, fontWeight: '700', letterSpacing: 0.4, marginTop: 12 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowLabel: { color: colors.text, fontSize: 15, fontWeight: '600' },
  rowValue: { color: colors.text, fontSize: 15, fontWeight: '700' },
  muted: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  disclaimer: { color: colors.textTertiary, fontSize: 12, lineHeight: 18, marginTop: 12 },
  empty: { alignItems: 'center', padding: 24, gap: 10 },
  emptyTitle: { color: colors.text, fontSize: 20, fontWeight: '700' },
  emptyBody: { color: colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  cta: { backgroundColor: colors.primary, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 12, marginTop: 8 },
  ctaText: { color: colors.black, fontWeight: '700' },
});
