import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import colors from '@/constants/colors';
import { useProduct } from '@/contexts/ProductContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function PrivacyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { privacy, updatePrivacy } = useProduct();

  const rows = [
    {
      key: 'shareAnalytics' as const,
      title: 'Product analytics',
      subtitle: 'Allow anonymous usage counts on this device to improve screens',
    },
    {
      key: 'personalizedOffers' as const,
      title: 'Personalized offers',
      subtitle: 'Use your profile to rank sample loan offers',
    },
    {
      key: 'shareWithPartners' as const,
      title: 'Share with partners',
      subtitle: 'Off until you opt in. No partner receives data in this build',
    },
    {
      key: 'showProfileInMarketplace' as const,
      title: 'P2P profile',
      subtitle: 'Show your first name on marketplace listings you create',
    },
  ];

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
            <ArrowLeft color={colors.text} size={24} strokeWidth={2} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Privacy</Text>
          <View style={{ width: 44 }} />
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.intro}>
            These switches are saved on this device. They do not send a profile to a partner until a backend is connected.
          </Text>
          {rows.map((row) => (
            <View key={row.key} style={styles.row}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={styles.title}>{row.title}</Text>
                <Text style={styles.subtitle}>{row.subtitle}</Text>
              </View>
              <Switch
                value={privacy[row.key]}
                onValueChange={(value) => updatePrivacy({ [row.key]: value })}
                trackColor={{ false: colors.borderSecondary, true: colors.primary }}
                thumbColor={colors.white}
              />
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
  intro: { color: colors.textSecondary, fontSize: 14, lineHeight: 20, marginBottom: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  title: { color: colors.text, fontSize: 16, fontWeight: '600' },
  subtitle: { color: colors.textSecondary, fontSize: 13, marginTop: 4, lineHeight: 18 },
});
