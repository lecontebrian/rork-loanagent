import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { ArrowLeft, Smartphone } from 'lucide-react-native';
import colors from '@/constants/colors';
import { useProduct } from '@/contexts/ProductContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function SessionsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { sessions, revokeSession } = useProduct();

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
            <ArrowLeft color={colors.text} size={24} strokeWidth={2} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Active Sessions</Text>
          <View style={{ width: 44 }} />
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.intro}>
            These are the devices remembered on this install. Signing one out removes it from the list. A server session list needs an account backend.
          </Text>
          {sessions.map((session) => (
            <View key={session.id} style={styles.card}>
              <View style={styles.icon}>
                <Smartphone color={colors.primary} size={20} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{session.device}</Text>
                <Text style={styles.meta}>{session.location}</Text>
                <Text style={styles.meta}>Active {new Date(session.lastActive).toLocaleString()}</Text>
              </View>
              {session.current ? (
                <Text style={styles.current}>This device</Text>
              ) : (
                <TouchableOpacity
                  onPress={() => {
                    Alert.alert('Sign out device', `Remove ${session.device} from this list?`, [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Sign out', style: 'destructive', onPress: () => revokeSession(session.id) },
                    ]);
                  }}
                >
                  <Text style={styles.revoke}>Sign out</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
          {sessions.length === 0 ? <Text style={styles.meta}>No sessions saved.</Text> : null}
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
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: colors.text, fontSize: 16, fontWeight: '600' },
  meta: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  current: { color: colors.success, fontSize: 12, fontWeight: '700' },
  revoke: { color: colors.error, fontSize: 13, fontWeight: '700' },
});
