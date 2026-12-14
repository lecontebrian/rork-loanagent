import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { ArrowLeft, Building2, Plus, AlertCircle } from 'lucide-react-native';
import colors from '@/constants/colors';
import { useApp } from '@/contexts/AppContext';
import { useProduct } from '@/contexts/ProductContext';
import { services } from '@/lib/config';
import { createLinkToken } from '@/lib/banking/liveServices';
import { recordConsent } from '@/lib/consentLog';
import DemoNotice from '@/components/DemoNotice';
import { DEMO_COPY } from '@/lib/serviceMode';
import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ConnectedAccountsScreen() {
  const router = useRouter();
  const { hasConnectedBank, connectBank, disconnectBank, hasConnectedExperian } = useApp();
  const { paymentMethods, bureaus } = useProduct();
  const linkedBureaus = bureaus.filter((bureau) => bureau.connected);
  const insets = useSafeAreaInsets();

  const handleConnectBank = async () => {
    const token = await createLinkToken();
    if (token.source === 'plaid' && token.linkToken) {
      await recordConsent('bank-link', 'Requested a Plaid link token.');
      Alert.alert('Plaid', token.message);
      return;
    }
    Alert.alert(
      'Connect Bank Account',
      token.source === 'demo'
        ? 'Plaid Link is not configured. Loan Agent will save a demo checking account on this device. It does not see your bank login.'
        : token.message,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Save demo account',
          onPress: () => {
            void recordConsent('bank-link', 'Saved a demo bank connection on this device.');
            connectBank();
            Alert.alert('Bank linked', 'Demo checking ••••4821 is saved on this device.');
          },
        },
      ]
    );
  };

  const handleDisconnectBank = () => {
    Alert.alert(
      'Disconnect Bank Account',
      'Remove the linked checking account from this device?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Disconnect', style: 'destructive', onPress: () => disconnectBank() },
      ]
    );
  };

  const handleConnectCreditBureau = () => {
    router.push('/settings/credit-bureau' as never);
  };

  const handleConnectPaymentMethod = () => {
    router.push('/settings/payment-method' as never);
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <ArrowLeft color={colors.text} size={24} strokeWidth={2} />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>Connected Accounts</Text>
          </View>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <DemoNotice message={DEMO_COPY.bank} />
          <View style={styles.content}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>BANKING</Text>
              {hasConnectedBank ? (
                <View style={styles.settingsGroup}>
                  <ConnectedAccountItem
                    icon={<Building2 color={colors.success} size={20} strokeWidth={2} />}
                    title="Demo checking"
                    subtitle={services.plaid ? '••••4821 · Plaid id set, Link token still required' : '••••4821 · On-device link'}
                    status="connected"
                    onPress={handleDisconnectBank}
                  />
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.addAccountButton}
                  onPress={handleConnectBank}
                  activeOpacity={0.7}
                >
                  <View style={styles.addIconContainer}>
                    <Plus color={colors.primary} size={24} strokeWidth={2} />
                  </View>
                  <View style={styles.addTextContainer}>
                    <Text style={styles.addTitle}>Connect Bank Account</Text>
                    <Text style={styles.addSubtitle}>Save a demo checking account on this device</Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>CREDIT MONITORING</Text>
              {linkedBureaus.length > 0 ? (
                <View style={styles.settingsGroup}>
                  {linkedBureaus.map((bureau) => (
                    <ConnectedAccountItem
                      key={bureau.id}
                      icon={<Building2 color={colors.success} size={20} strokeWidth={2} />}
                      title={bureau.name}
                      subtitle={hasConnectedExperian ? `Score ${bureau.score ?? 'on file'} · Linked` : 'Linked on this device'}
                      status="connected"
                      onPress={handleConnectCreditBureau}
                      actionLabel="Manage"
                    />
                  ))}
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.addAccountButton}
                  onPress={handleConnectCreditBureau}
                  activeOpacity={0.7}
                >
                  <View style={styles.addIconContainer}>
                    <Plus color={colors.primary} size={24} strokeWidth={2} />
                  </View>
                  <View style={styles.addTextContainer}>
                    <Text style={styles.addTitle}>Connect Credit Bureau</Text>
                    <Text style={styles.addSubtitle}>Link Experian, Equifax, or TransUnion</Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>PAYMENT METHODS</Text>
              {paymentMethods.length > 0 ? (
                <View style={styles.settingsGroup}>
                  {paymentMethods.map((method) => (
                    <ConnectedAccountItem
                      key={method.id}
                      icon={<Building2 color={colors.success} size={20} strokeWidth={2} />}
                      title={`${method.brand} ••••${method.last4}`}
                      subtitle={`${method.holder} · ${services.stripe ? 'Stripe key set' : 'Not charged'}`}
                      status="connected"
                      onPress={handleConnectPaymentMethod}
                      actionLabel="Manage"
                    />
                  ))}
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.addAccountButton}
                  onPress={handleConnectPaymentMethod}
                  activeOpacity={0.7}
                >
                  <View style={styles.addIconContainer}>
                    <Plus color={colors.primary} size={24} strokeWidth={2} />
                  </View>
                  <View style={styles.addTextContainer}>
                    <Text style={styles.addTitle}>Add Payment Method</Text>
                    <Text style={styles.addSubtitle}>Credit or debit card for payments</Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.infoBox}>
              <AlertCircle color={colors.primary} size={20} strokeWidth={2} />
              <Text style={styles.infoText}>
                Your financial data is encrypted and securely stored. We never store your banking credentials.
              </Text>
            </View>

            <View style={styles.bottomPadding} />
          </View>
        </ScrollView>
      </View>
    </>
  );
}

function ConnectedAccountItem({
  icon,
  title,
  subtitle,
  status,
  onPress,
  actionLabel = 'Disconnect',
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  status: 'connected' | 'disconnected';
  onPress: () => void;
  actionLabel?: string;
}) {
  return (
    <View style={styles.connectedItem}>
      <View style={[styles.connectedIcon, { backgroundColor: status === 'connected' ? '#E6F7ED' : '#FFE6E6' }]}>
        {icon}
      </View>
      <View style={styles.connectedContent}>
        <Text style={styles.connectedTitle}>{title}</Text>
        <Text style={styles.connectedSubtitle}>{subtitle}</Text>
      </View>
      <TouchableOpacity
        style={styles.disconnectButton}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <Text style={styles.disconnectText}>{actionLabel}</Text>
      </TouchableOpacity>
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
    paddingBottom: 40,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 28,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: colors.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  settingsGroup: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...colors.shadow,
  },
  addAccountButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    padding: 20,
    ...colors.shadow,
  },
  addIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  addTextContainer: {
    flex: 1,
  },
  addTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: colors.text,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  addSubtitle: {
    fontSize: 13,
    fontWeight: '400' as const,
    color: colors.textSecondary,
    letterSpacing: -0.1,
  },
  connectedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  connectedIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  connectedContent: {
    flex: 1,
  },
  connectedTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: colors.text,
    marginBottom: 3,
    letterSpacing: -0.3,
  },
  connectedSubtitle: {
    fontSize: 13,
    fontWeight: '400' as const,
    color: colors.textSecondary,
    letterSpacing: -0.1,
  },
  disconnectButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#FFE6E6',
  },
  disconnectText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: colors.error,
    letterSpacing: -0.1,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginHorizontal: 28,
    marginTop: 24,
    gap: 12,
    ...colors.shadow,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500' as const,
    color: colors.textSecondary,
    lineHeight: 18,
    letterSpacing: -0.1,
  },
  bottomPadding: {
    height: 40,
  },
});
