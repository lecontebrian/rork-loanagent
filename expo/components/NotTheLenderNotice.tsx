import { useState } from 'react';
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import colors from '@/constants/colors';
import { recordConsent } from '@/lib/consentLog';

const COPY =
  'Loan Agent helps you compare sample loan numbers. It is not a lender, it does not approve loans, and it does not decide a credit score. A lender makes those decisions after its own review.';

export default function NotTheLenderNotice({
  onAcknowledge,
}: {
  onAcknowledge: () => void;
}) {
  const [checked, setChecked] = useState(false);
  return (
    <View style={styles.card} accessibilityRole="summary">
      <Text style={styles.kicker}>Before you continue</Text>
      <Text style={styles.body}>{COPY}</Text>
      <TouchableOpacity
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel="I understand Loan Agent is not the lender"
        style={styles.checkRow}
        onPress={() => setChecked((value) => !value)}
      >
        <View style={[styles.box, checked && styles.boxOn]} />
        <Text style={styles.checkLabel}>I understand Loan Agent is not the lender</Text>
      </TouchableOpacity>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Continue to sensitive details"
        accessibilityState={{ disabled: !checked }}
        disabled={!checked}
        style={[styles.button, !checked && styles.buttonOff]}
        onPress={() => {
          void recordConsent('not-the-lender', COPY);
          onAcknowledge();
        }}
      >
        <Text style={styles.buttonText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  kicker: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.4,
    color: colors.primaryDark,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
  },
  checkRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  boxOn: {
    backgroundColor: colors.primary,
  },
  checkLabel: {
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text,
  },
  button: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonOff: {
    opacity: 0.45,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.black,
  },
});
