import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Animated } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import React, { useState, useEffect, useRef } from 'react';
import { ArrowRightLeft } from 'lucide-react-native';
import colors from '@/constants/colors';
import { useApp } from '@/contexts/AppContext';
import { generateLoanOffers } from '@/mocks/loanData';
import { LoanOffer, LoanType } from '@/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PaywallModal from '@/components/PaywallModal';
import { DEMO_COPY } from '@/lib/serviceMode';
import { EM, ScreenBackdrop, TabBar } from '@/components/emerald';
import { Fine, OfferPanel, PageHeader } from '@/components/emeraldChrome';

export default function LoanOffersScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const loanType = params.type as LoanType;
  const amount = params.amount ? Number(params.amount) : 50000;
  const insets = useSafeAreaInsets();
  
  const { creditInfo, applyForLoan } = useApp();
  const [offers, setOffers] = useState<LoanOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPaywall, setShowPaywall] = useState(false);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    setTimeout(() => {
      const generated = generateLoanOffers(
        loanType || 'personal',
        amount,
        creditInfo?.score || 720
      );
      setOffers(generated);
      setLoading(false);
      
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
      ]).start();
    }, 1500);
  }, [loanType, amount, creditInfo, fadeAnim, slideAnim]);

  const openOffer = (offer: LoanOffer) => {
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
    } as never);
  };

  const handleCompare = () => {
    router.push({
      pathname: '/compare-offers' as never,
      params: { type: loanType || 'personal', amount: String(amount) },
    } as never);
  };

  const handleApply = (offer: LoanOffer) => {
    applyForLoan(offer);
    router.push(`/application/questionnaire?offerId=${offer.id}` as any);
  };

  if (loading) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={[styles.container, { paddingTop: insets.top }]}>
          <View style={styles.loadingContainer}>
            <View style={styles.loadingSpinnerContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
            <Text style={styles.loadingText}>Building sample estimates</Text>
            <Text style={styles.loadingSubtext}>
              Using the illustrative score {creditInfo?.score || 720}
            </Text>
            <View style={styles.loadingDots}>
              <View style={[styles.loadingDot, { backgroundColor: colors.primary }]} />
              <View style={[styles.loadingDot, { backgroundColor: colors.secondary }]} />
              <View style={[styles.loadingDot, { backgroundColor: colors.warning }]} />
            </View>
          </View>
        </View>
      </>
    );
  }

  const initials = (name: string) => name.split(' ').slice(0, 2).map((part) => part[0]).join('').toUpperCase();

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenBackdrop>
        <View style={{ flex: 1, paddingTop: insets.top }}>
          <View style={{ paddingHorizontal: 20 }}>
            <PageHeader
              title="Loan offers"
              subtitle="Pre-qualified · no credit score impact"
              onBack={() => router.back()}
              right={
                <TouchableOpacity onPress={handleCompare} style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: EM.line }}>
                  <ArrowRightLeft color={EM.text} size={18} />
                </TouchableOpacity>
              }
            />
          </View>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}>
            <View style={{ marginTop: 14, padding: 14, borderRadius: 24, borderWidth: 1, borderColor: EM.line, backgroundColor: 'rgba(255,255,255,0.045)', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={{ color: EM.muted, fontSize: 11, letterSpacing: 1.4, fontWeight: '600' }}>LOAN AMOUNT</Text>
                <Text style={{ color: EM.text, fontSize: 24, fontWeight: '800', marginTop: 2 }}>${amount.toLocaleString()} <Text style={{ fontSize: 13, color: EM.muted, fontWeight: '600' }}>· {loanType || 'personal'}</Text></Text>
              </View>
              <View style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 14, backgroundColor: EM.accTint, borderWidth: 1, borderColor: EM.accLine }}>
                <Text style={{ color: EM.glow, fontSize: 20, fontWeight: '800' }}>{creditInfo?.score || 720}</Text>
                <Text style={{ color: EM.muted, fontSize: 11 }}>Sample</Text>
              </View>
            </View>
            {offers.map((offer, index) => (
              <OfferPanel
                key={offer.id}
                name={offer.lender.name}
                initials={initials(offer.lender.name)}
                apr={`${offer.interestRate}%`}
                monthly={`$${Math.round(offer.monthlyPayment).toLocaleString()}`}
                term={`${offer.termMonths} mo`}
                match={`${offer.approvalLikelihood}%`}
                best={index === 0}
                cta={index === 0 ? `Continue with ${offer.lender.name}` : 'View details'}
                onPress={() => (index === 0 ? handleApply(offer) : openOffer(offer))}
              />
            ))}
            <TouchableOpacity onPress={() => router.push('/application/document-scan' as never)}>
              <Text style={{ color: EM.glow, marginTop: 14, fontWeight: '600' }}>Scan a document into the application</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/referral' as never)}>
              <Text style={{ color: EM.glow, marginTop: 8, fontWeight: '600' }}>Ask a marketplace to contact you</Text>
            </TouchableOpacity>
            <Fine>{DEMO_COPY.offers}</Fine>
          </ScrollView>
        </View>
        <TabBar active="offers" />
      </ScreenBackdrop>
      <PaywallModal
        visible={showPaywall}
        onClose={() => setShowPaywall(false)}
        featureName="Side-by-Side Comparison"
        benefitDescription="Compare APRs, fees, and terms of multiple loans instantly."
      />
    </>
  );
}


function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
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
    ...colors.shadow,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 12,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...colors.shadow,
  },
  notificationBadge: {
    position: 'absolute' as const,
    top: 6,
    right: 6,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  notificationBadgeText: {
    fontSize: 10,
    fontWeight: '700' as const,
    color: colors.text,
    letterSpacing: -0.1,
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: colors.text,
    letterSpacing: -0.3,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 28,
    paddingTop: 8,
  },
  resultHeader: {
    marginBottom: 28,
  },
  title: {
    fontSize: 34,
    fontWeight: '800' as const,
    color: colors.text,
    marginBottom: 8,
    letterSpacing: -0.8,
  },
  description: {
    fontSize: 17,
    fontWeight: '400' as const,
    color: colors.textSecondary,
    lineHeight: 25,
    letterSpacing: -0.3,
  },
  offersList: {
    gap: 24,
  },
  offerCard: {
    padding: 28,
    backgroundColor: colors.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    ...colors.shadowMedium,
    position: 'relative' as const,
  },
  bestMatchBadge: {
    position: 'absolute' as const,
    top: -12,
    right: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    ...colors.shadow,
  },
  bestMatchText: {
    fontSize: 11,
    fontWeight: '800' as const,
    color: colors.black,
    letterSpacing: 0.8,
  },
  offerHeader: {
    marginBottom: 24,
    marginTop: 8,
  },
  lenderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  lenderLogo: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.surfaceTertiary,
  },
  lenderName: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 6,
    letterSpacing: -0.4,
  },
  approvalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  approvalDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  approvalText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: colors.text,
    letterSpacing: -0.2,
  },
  rateSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSecondary,
  },
  rateContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  rate: {
    fontSize: 48,
    fontWeight: '800' as const,
    color: colors.text,
    letterSpacing: -1.5,
  },
  rateLabel: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: colors.textSecondary,
    letterSpacing: -0.2,
  },
  monthlySummary: {
    alignItems: 'flex-end',
  },
  monthlySummaryLabel: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: colors.textSecondary,
    marginBottom: 4,
    letterSpacing: -0.1,
  },
  monthlySummaryValue: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: colors.text,
    letterSpacing: -0.5,
  },
  offerDetails: {
    gap: 14,
    marginBottom: 24,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 15,
    fontWeight: '400' as const,
    color: colors.textSecondary,
    letterSpacing: -0.2,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: colors.text,
    letterSpacing: -0.3,
  },
  features: {
    gap: 12,
    marginBottom: 20,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  featureText: {
    fontSize: 15,
    fontWeight: '400' as const,
    color: colors.text,
    letterSpacing: -0.2,
  },
  processingTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: colors.borderSecondary,
  },
  processingText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: colors.textTertiary,
    letterSpacing: -0.1,
  },
  applyButton: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  applyButtonGradient: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  applyButtonSecondary: {
    paddingVertical: 18,
    alignItems: 'center',
    backgroundColor: colors.surfaceTertiary,
    borderRadius: 16,
  },
  applyButtonTextPrimary: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: colors.black,
    letterSpacing: -0.3,
  },
  applyButtonText: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: colors.text,
    letterSpacing: -0.3,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 48,
  },
  loadingSpinnerContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
    ...colors.shadowMedium,
  },
  loadingText: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  loadingSubtext: {
    fontSize: 15,
    fontWeight: '400' as const,
    color: colors.textSecondary,
    textAlign: 'center',
    letterSpacing: -0.2,
  },
  loadingDots: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 24,
  },
  loadingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
