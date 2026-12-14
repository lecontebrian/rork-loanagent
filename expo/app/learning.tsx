import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { ArrowLeft, ChevronDown, ChevronRight } from 'lucide-react-native';
import colors from '@/constants/colors';
import { lessons } from '@/constants/helpContent';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';

export default function LearningScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [openId, setOpenId] = useState<string | null>(lessons[0]?.id ?? null);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
            <ArrowLeft color={colors.text} size={24} strokeWidth={2} />
          </TouchableOpacity>
          <View style={{ alignItems: 'center' }}>
            <Text style={styles.headerTitle}>Learning</Text>
            <Text style={styles.headerSubtitle}>{lessons.length} short lessons</Text>
          </View>
          <View style={{ width: 44 }} />
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          {lessons.map((lesson) => {
            const open = openId === lesson.id;
            return (
              <TouchableOpacity
                key={lesson.id}
                style={styles.card}
                activeOpacity={0.85}
                onPress={() => setOpenId(open ? null : lesson.id)}
              >
                <View style={styles.cardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.title}>{lesson.title}</Text>
                    <Text style={styles.meta}>{lesson.minutes} min read</Text>
                  </View>
                  {open ? <ChevronDown color={colors.textSecondary} size={18} /> : <ChevronRight color={colors.textSecondary} size={18} />}
                </View>
                {open ? <Text style={styles.body}>{lesson.body}</Text> : null}
              </TouchableOpacity>
            );
          })}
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
  headerTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  headerSubtitle: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  content: { padding: 20, gap: 12, paddingBottom: 40 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  meta: { color: colors.textSecondary, marginTop: 4, fontSize: 13 },
  body: { color: colors.textSecondary, fontSize: 15, lineHeight: 22, marginTop: 12 },
});