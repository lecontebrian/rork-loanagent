import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { ArrowLeft, CreditCard } from 'lucide-react-native';
import colors from '@/constants/colors';
import { useProduct } from '@/contexts/ProductContext';
import { services } from '@/lib/config';
import DemoNotice from '@/components/DemoNotice';
import { DEMO_COPY } from '@/lib/serviceMode';
import { createPaymentIntent } from '@/lib/banking/liveServices';
import { recordConsent } from '@/lib/consentLog';
import FormModal, { ModalButton, ModalField } from '@/components/FormModal';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';

const BRANDS = ['Visa', 'Mastercard', 'Amex', 'Debit'];

export default function PaymentMethodScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { paymentMethods, addPaymentMethod, removePaymentMethod } = useProduct();
  const [open, setOpen] = useState(false);
  const [holder, setHolder] = useState('');
  const [last4, setLast4] = useState('');
  const [expiry, setExpiry] = useState('');
  const [brand, setBrand] = useState('Visa');

  const save = () => {
    if (!/^\d{4}$/.test(last4)) {
      Alert.alert('Check the card', 'Enter the last 4 digits only. Full card numbers are not stored.');
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
      Alert.alert('Check the expiry', 'Use MM/YY.');
      return;
    }
    if (holder.trim().length < 2) {
      Alert.alert('Name on card', 'Enter the name on the card.');
      return;
    }
    addPaymentMethod({ brand, last4, expiry, holder: holder.trim() });
    setHolder('');
    setLast4('');
    setExpiry('');
    setOpen(false);
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
            <ArrowLeft color={colors.text} size={24} strokeWidth={2} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Payment Methods</Text>
          <View style={{ width: 44 }} />
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <DemoNotice message={DEMO_COPY.premium} />
          <Text style={styles.intro}>
            {services.stripe
              ? 'A Stripe publishable key is set. Charges still need a server to create payment intents. This list stores the last 4 digits only.'
              : 'Stripe is not configured, so cards are saved on this device and are not charged. Add EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY plus a server before taking payments.'}
          </Text>
          {paymentMethods.length === 0 ? (
            <View style={styles.empty}>
              <CreditCard color={colors.textTertiary} size={28} />
              <Text style={styles.emptyTitle}>No cards saved</Text>
              <Text style={styles.emptyBody}>Add a card to use it when a payments provider is connected.</Text>
            </View>
          ) : paymentMethods.map((method) => (
            <View key={method.id} style={styles.card}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{method.brand} ••••{method.last4}</Text>
                <Text style={styles.cardMeta}>{method.holder} · Expires {method.expiry}</Text>
              </View>
              <TouchableOpacity onPress={() => removePaymentMethod(method.id)}>
                <Text style={styles.remove}>Remove</Text>
              </TouchableOpacity>
            </View>
          ))}
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Check whether card payments can be prepared"
            style={styles.add}
            onPress={async () => {
              await recordConsent('payment', 'Asked Loan Agent to prepare a card payment. This does not charge the card by itself.');
              const result = await createPaymentIntent(100);
              Alert.alert('Payments', result.message);
            }}
          >
            <Text style={styles.addText}>Check payment setup</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.add} onPress={() => setOpen(true)}>
            <Text style={styles.addText}>Add card</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
      <FormModal visible={open} title="Add a card" subtitle="Only the last 4 digits are stored." onClose={() => setOpen(false)}>
        <View style={styles.brands}>
          {BRANDS.map((item) => (
            <TouchableOpacity key={item} style={[styles.brand, brand === item && styles.brandOn]} onPress={() => setBrand(item)}>
              <Text style={[styles.brandText, brand === item && styles.brandTextOn]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <ModalField label="Name on card" value={holder} onChangeText={setHolder} placeholder="Alex Rivera" />
        <ModalField label="Last 4 digits" value={last4} onChangeText={setLast4} placeholder="4242" keyboardType="number-pad" maxLength={4} />
        <ModalField label="Expiry" value={expiry} onChangeText={setExpiry} placeholder="08/28" maxLength={5} />
        <ModalButton label="Save on this device" onPress={save} />
      </FormModal>
    </>
  );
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
  headerTitle: { color: colors.text, fontSize: 17, fontWeight: '600' },
  content: { padding: 20, gap: 12 },
  intro: { color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
  empty: {
    alignItems: 'center',
    padding: 28,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: 8,
  },
  emptyTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  emptyBody: { color: colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  cardTitle: { color: colors.text, fontSize: 16, fontWeight: '600' },
  cardMeta: { color: colors.textSecondary, marginTop: 4 },
  remove: { color: colors.error, fontWeight: '700' },
  add: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  addText: { color: colors.black, fontWeight: '700', fontSize: 16 },
  brands: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  brand: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  brandOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  brandText: { color: colors.textSecondary, fontWeight: '600' },
  brandTextOn: { color: colors.black },
});
