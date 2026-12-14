import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { ArrowLeft, Send } from 'lucide-react-native';
import colors from '@/constants/colors';
import { useProduct } from '@/contexts/ProductContext';
import { services } from '@/lib/config';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';

export default function SupportChatScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { supportMessages, sendSupportMessage } = useProduct();
  const [draft, setDraft] = useState('');

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    sendSupportMessage(text);
    setDraft('');
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <KeyboardAvoidingView
        style={[styles.container, { paddingTop: insets.top }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
            <ArrowLeft color={colors.text} size={24} strokeWidth={2} />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Support</Text>
            <Text style={styles.headerSubtitle}>{services.supportEmail ? 'Inbox connected' : 'On-device thread'}</Text>
          </View>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView contentContainerStyle={styles.messages} showsVerticalScrollIndicator={false}>
          <View style={styles.note}>
            <Text style={styles.noteText}>
              {services.supportEmail
                ? 'Messages are saved here. A support inbox is configured for email delivery once that service is connected.'
                : 'A specialist inbox is not connected. Replies on this screen are saved on your device and explain where to go in the app.'}
            </Text>
          </View>
          {supportMessages.length === 0 ? (
            <Text style={styles.empty}>Ask about an application, a payment, security, or exporting your data.</Text>
          ) : supportMessages.map((message) => (
            <View
              key={message.id}
              style={[styles.bubble, message.role === 'user' ? styles.userBubble : styles.agentBubble]}
            >
              <Text style={[styles.bubbleText, message.role === 'user' && styles.userText]}>{message.text}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={[styles.composer, { paddingBottom: insets.bottom + 12 }]}>
          <TextInput
            style={styles.input}
            value={draft}
            onChangeText={setDraft}
            placeholder="Write a message"
            placeholderTextColor={colors.textTertiary}
            multiline
          />
          <TouchableOpacity style={[styles.send, !draft.trim() && styles.sendDisabled]} onPress={send} disabled={!draft.trim()}>
            <Send color={draft.trim() ? colors.black : colors.textTertiary} size={18} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
    paddingVertical: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: { alignItems: 'center' },
  headerTitle: { color: colors.text, fontSize: 17, fontWeight: '600' },
  headerSubtitle: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  messages: { padding: 20, gap: 10 },
  note: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 8,
  },
  noteText: { color: colors.textSecondary, fontSize: 13, lineHeight: 18 },
  empty: { color: colors.textSecondary, fontSize: 15, lineHeight: 22, marginTop: 12 },
  bubble: { maxWidth: '86%', borderRadius: 16, padding: 12 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: colors.primary },
  agentBubble: { alignSelf: 'flex-start', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  bubbleText: { color: colors.text, fontSize: 15, lineHeight: 21 },
  userText: { color: colors.black },
  composer: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: { backgroundColor: colors.surface },
});
