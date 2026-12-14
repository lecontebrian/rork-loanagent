import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, ChevronDown, ChevronRight } from 'lucide-react-native';
import colors from '@/constants/colors';
import { faqs, guides, tutorials } from '@/constants/helpContent';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';

type Section = 'faq' | 'docs' | 'tutorials';

export default function ResourcesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ section?: string }>();
  const initial: Section = params.section === 'docs' || params.section === 'tutorials' ? params.section : 'faq';
  const [section, setSection] = useState<Section>(initial);
  const [openId, setOpenId] = useState<string | null>(null);

  const title = section === 'docs' ? 'Guides' : section === 'tutorials' ? 'Tutorials' : 'FAQ';

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
            <ArrowLeft color={colors.text} size={24} strokeWidth={2} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{title}</Text>
          <View style={{ width: 44 }} />
        </View>

        <View style={styles.tabs}>
          {([
            ['faq', 'FAQ'],
            ['docs', 'Guides'],
            ['tutorials', 'Tutorials'],
          ] as const).map(([id, label]) => (
            <TouchableOpacity
              key={id}
              style={[styles.tab, section === id && styles.tabActive]}
              onPress={() => {
                setSection(id);
                setOpenId(null);
              }}
            >
              <Text style={[styles.tabText, section === id && styles.tabTextActive]}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {section === 'faq' && faqs.map((item) => {
            const open = openId === item.question;
            return (
              <TouchableOpacity
                key={item.question}
                style={styles.card}
                activeOpacity={0.8}
                onPress={() => setOpenId(open ? null : item.question)}
              >
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>{item.question}</Text>
                  {open ? (
                    <ChevronDown color={colors.textSecondary} size={18} />
                  ) : (
                    <ChevronRight color={colors.textSecondary} size={18} />
                  )}
                </View>
                {open ? <Text style={styles.cardBody}>{item.answer}</Text> : null}
              </TouchableOpacity>
            );
          })}

          {section === 'docs' && guides.map((item) => {
            const open = openId === item.title;
            return (
              <TouchableOpacity
                key={item.title}
                style={styles.card}
                activeOpacity={0.8}
                onPress={() => setOpenId(open ? null : item.title)}
              >
                <View style={styles.cardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.cardSummary}>{item.summary}</Text>
                  </View>
                  {open ? (
                    <ChevronDown color={colors.textSecondary} size={18} />
                  ) : (
                    <ChevronRight color={colors.textSecondary} size={18} />
                  )}
                </View>
                {open ? <Text style={styles.cardBody}>{item.body}</Text> : null}
              </TouchableOpacity>
            );
          })}

          {section === 'tutorials' && tutorials.map((item) => {
            const open = openId === item.title;
            return (
              <TouchableOpacity
                key={item.title}
                style={styles.card}
                activeOpacity={0.8}
                onPress={() => setOpenId(open ? null : item.title)}
              >
                <View style={styles.cardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.cardSummary}>{item.minutes} min · {item.steps.length} steps</Text>
                  </View>
                  {open ? (
                    <ChevronDown color={colors.textSecondary} size={18} />
                  ) : (
                    <ChevronRight color={colors.textSecondary} size={18} />
                  )}
                </View>
                {open ? item.steps.map((step, index) => (
                  <Text key={step} style={styles.step}>{index + 1}. {step}</Text>
                )) : null}
              </TouchableOpacity>
            );
          })}
          <View style={{ height: 32 }} />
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
  headerTitle: { fontSize: 17, fontWeight: '600', color: colors.text },
  tabs: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, marginBottom: 8 },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabActive: { backgroundColor: colors.primary },
  tabText: { color: colors.textSecondary, fontWeight: '600', fontSize: 13 },
  tabTextActive: { color: colors.black },
  content: { padding: 20, gap: 12 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardTitle: { flex: 1, color: colors.text, fontSize: 16, fontWeight: '600' },
  cardSummary: { color: colors.textSecondary, fontSize: 13, marginTop: 4 },
  cardBody: { color: colors.textSecondary, fontSize: 14, lineHeight: 21, marginTop: 12 },
  step: { color: colors.textSecondary, fontSize: 14, lineHeight: 21, marginTop: 8 },
});
