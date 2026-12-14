import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '@/constants/colors';
import { useApp } from '@/contexts/AppContext';
import { REFERRAL_DISCLOSURE, submitReferral } from '@/lib/referral/marketplace';
import { recordConsent } from '@/lib/consentLog';

export default function ReferralScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { userProfile } = useApp();
  const [amount, setAmount] = useState('10000');
  const [purpose, setPurpose] = useState('Personal expense');
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);

  const send = async () => {
    if (!accepted) {
      Alert.alert('Consent', 'Record consent before a marketplace can be contacted.');
      return;
    }
    setBusy(true);
    const consent = await recordConsent('lender-referral', REFERRAL_DISCLOSURE);
    const result = await submitReferral({
      firstName: userProfile?.firstName || '',
      lastName: userProfile?.lastName || '',
      email: userProfile?.email || '',
      phone: userProfile?.phone || '',
      loanAmount: Number(amount.replace(/\D/g, '')) || 0,
      loanPurpose: purpose,
      consent: { accepted: true, statement: REFERRAL_DISCLOSURE, acceptedAt: consent.createdAt },
    });
    setBusy(false);
    Alert.alert('Marketplace', result.message, [{ text: 'OK', onPress: () => router.back() }]);
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>Ask a marketplace</Text>
        <Text style={styles.body}>{REFERRAL_DISCLOSURE}</Text>
        <Text style={styles.label}>Amount</Text>
        <TextInput accessibilityLabel="Loan amount" style={styles.input} value={amount} onChangeText={setAmount} keyboardType="number-pad" />
        <Text style={styles.label}>Purpose</Text>
        <TextInput accessibilityLabel="Loan purpose" style={styles.input} value={purpose} onChangeText={setPurpose} />
        <TouchableOpacity
          accessibilityRole="checkbox"
          accessibilityState={{ checked: accepted }}
          accessibilityLabel="I agree to be contacted by a lending marketplace"
          style={styles.check}
          onPress={() => setAccepted((value) => !value)}
        >
          <View style={[styles.box, accepted && styles.boxOn]} />
          <Text style={styles.checkText}>I agree to be contacted. This is not an approval.</Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Submit marketplace lead"
          style={[styles.button, (!accepted || busy) && styles.off]}
          disabled={!accepted || busy}
          onPress={send}
        >
          <Text style={styles.buttonText}>{busy ? 'Sending' : 'Submit lead'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 12, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  body: { fontSize: 16, lineHeight: 24, color: colors.text },
  label: { fontSize: 13, fontWeight: '700', color: colors.textSecondary },
  input: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  check: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.primary },
  boxOn: { backgroundColor: colors.primary },
  checkText: { flex: 1, fontSize: 15, lineHeight: 20, color: colors.text },
  button: { minHeight: 48, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  off: { opacity: 0.45 },
  buttonText: { fontSize: 16, fontWeight: '800', color: colors.black },
});
