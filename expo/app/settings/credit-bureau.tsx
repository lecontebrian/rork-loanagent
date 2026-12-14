import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { ArrowLeft, CheckCircle } from 'lucide-react-native';
import colors from '@/constants/colors';
import { useApp } from '@/contexts/AppContext';
import { BureauLink, useProduct } from '@/contexts/ProductContext';
import { services } from '@/lib/config';
import DemoNotice from '@/components/DemoNotice';
import { DEMO_COPY } from '@/lib/serviceMode';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function CreditBureauScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { creditInfo, connectExperian, disconnectExperian } = useApp();
  const { bureaus, setBureau } = useProduct();

  const toggle = (bureau: BureauLink) => {
    if (bureau.connected) {
      Alert.alert(`Disconnect ${bureau.name}`, 'Remove this bureau link from the device?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Disconnect',
          style: 'destructive',
          onPress: () => {
            const anyLeft = setBureau(bureau.id, false);
            if (!anyLeft) disconnectExperian();
          },
        },
      ]);
      return;
    }

    const score = creditInfo?.score ?? (bureau.id === 'experian' ? 720 : bureau.id === 'equifax' ? 714 : 726);
    Alert.alert(
      `Link ${bureau.name}`,
      services.experian
        ? 'A bureau partner id is set, but this build still stores the score already on your profile. A live pull needs the bureau SDK and user consent on their site.'
        : `${bureau.name} is not connected to a live pull. Loan Agent will store a score from your profile (${score}) on this device. Add EXPO_PUBLIC_EXPERIAN_PARTNER_ID for a partner integration.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Link on device',
          onPress: () => {
            setBureau(bureau.id, true, score);
            connectExperian();
          },
        },
      ]
    );
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
            <ArrowLeft color={colors.text} size={24} strokeWidth={2} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Credit Bureaus</Text>
          <View style={{ width: 44 }} />
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <DemoNotice message={DEMO_COPY.score} />
          <Text style={styles.intro}>
            Linking a bureau records it for offer matching and the credit report screen. It does not file disputes or pull a new file from the bureau.
          </Text>
          {bureaus.map((bureau) => (
            <View key={bureau.id} style={styles.card}>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{bureau.name}</Text>
                <Text style={styles.meta}>
                  {bureau.connected
                    ? `Score on file ${bureau.score ?? '—'} · Linked ${bureau.connectedAt ? new Date(bureau.connectedAt).toLocaleDateString() : ''}`
                    : 'Not linked'}
                </Text>
              </View>
              {bureau.connected ? <CheckCircle color={colors.success} size={18} /> : null}
              <TouchableOpacity style={styles.action} onPress={() => toggle(bureau)}>
                <Text style={[styles.actionText, bureau.connected && styles.disconnect]}>
                  {bureau.connected ? 'Disconnect' : 'Link'}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      </View>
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
  intro: { color: colors.textSecondary, fontSize: 14, lineHeight: 20, marginBottom: 4 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  title: { color: colors.text, fontSize: 16, fontWeight: '600' },
  meta: { color: colors.textSecondary, fontSize: 13, marginTop: 4 },
  action: { paddingHorizontal: 8, paddingVertical: 6 },
  actionText: { color: colors.primary, fontWeight: '700' },
  disconnect: { color: colors.error },
});
