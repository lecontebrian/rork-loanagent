import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Image, Alert } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '@/constants/colors';
import NotTheLenderNotice from '@/components/NotTheLenderNotice';
import { recognizeDocument, ocrEndpoint } from '@/lib/ocr';
import { parseRawFinancialText } from '@/utils/ocrParser';
import { savePendingScan } from '@/lib/pendingScan';

export default function DocumentScanScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [cleared, setCleared] = useState(false);
  const [uri, setUri] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [status, setStatus] = useState('');

  const takeImage = async (source: 'camera' | 'library') => {
    const permission = source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Allow camera or photo access to attach a document.');
      return;
    }
    const result = source === 'camera'
      ? await ImagePicker.launchCameraAsync({ base64: true, quality: 0.6 })
      : await ImagePicker.launchImageLibraryAsync({ base64: true, quality: 0.6 });
    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    setUri(asset.uri);
    const recognized = await recognizeDocument({
      base64: asset.base64,
      mimeType: asset.mimeType,
    });
    if (recognized.text) {
      setText(recognized.text);
      setStatus('Text came back from the configured OCR service. Check it before continuing.');
    } else if (ocrEndpoint(process.env as Record<string, string | undefined>)) {
      setStatus('The OCR service did not return text. Type or paste the amounts you can read.');
    } else {
      setStatus('No OCR service is configured. Type or paste the income and loan amounts from the image.');
    }
  };

  const continueWithText = async () => {
    const parsed = parseRawFinancialText(text);
    await savePendingScan(parsed);
    router.push('/application/questionnaire' as never);
  };

  if (!cleared) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + 12 }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <NotTheLenderNotice onAcknowledge={() => setCleared(true)} />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>Scan a document</Text>
        <Text style={styles.body}>
          Add a pay stub or a note with income and a loan amount. The parser reads the text. It does not approve a loan.
        </Text>
        <View style={styles.row}>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Take a photo" style={styles.button} onPress={() => takeImage('camera')}>
            <Text style={styles.buttonText}>Take photo</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Choose an image" style={styles.button} onPress={() => takeImage('library')}>
            <Text style={styles.buttonText}>Choose image</Text>
          </TouchableOpacity>
        </View>
        {uri ? <Image source={{ uri }} style={styles.preview} accessibilityLabel="Selected document image" /> : null}
        {status ? <Text style={styles.status}>{status}</Text> : null}
        <TextInput
          accessibilityLabel="Document text"
          style={styles.input}
          multiline
          placeholder="Monthly income: $4200&#10;Loan amount: $15000"
          placeholderTextColor={colors.textTertiary}
          value={text}
          onChangeText={setText}
        />
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Use this text in the application"
          style={[styles.primary, text.trim().length === 0 && styles.disabled]}
          disabled={text.trim().length === 0}
          onPress={continueWithText}
        >
          <Text style={styles.primaryText}>Use in application</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 14, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  body: { fontSize: 16, lineHeight: 24, color: colors.textSecondary },
  row: { flexDirection: 'row', gap: 12 },
  button: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: 16, fontWeight: '700', color: colors.text },
  preview: { width: '100%', height: 180, borderRadius: 12, backgroundColor: colors.surfaceSecondary },
  status: { fontSize: 14, lineHeight: 20, color: colors.text },
  input: {
    minHeight: 140,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    padding: 12,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  primary: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.45 },
  primaryText: { fontSize: 16, fontWeight: '800', color: colors.black },
});
