import { Text, View, StyleSheet, TouchableOpacity } from 'react-native';
import colors from '@/constants/colors';
import { DEMO_COPY } from '@/lib/serviceMode';
import ScoreRing from '@/components/ScoreRing';

export default function HomeHero({
  score,
  scoreLabel,
  nextPayment,
  nextPaymentDate,
  onNext,
  nextLabel,
}: {
  score: number | null;
  scoreLabel: string;
  nextPayment: number | null;
  nextPaymentDate: string | null;
  onNext: () => void;
  nextLabel: string;
}) {
  return (
    <View style={styles.card} accessibilityRole="summary">
      <Text style={styles.kicker}>YOUR NEXT LOOK</Text>
      <View style={styles.row}>
        <View style={styles.block}>
          <Text style={styles.label}>Illustrative score</Text>
          <ScoreRing score={score} size={116} />
          <Text style={styles.meta}>{scoreLabel}</Text>
        </View>
        <View style={styles.block}>
          <Text style={styles.label}>Next sample payment</Text>
          <Text style={styles.value}>{nextPayment != null ? `$${Math.round(nextPayment).toLocaleString()}` : '—'}</Text>
          <Text style={styles.meta}>{nextPaymentDate ? new Date(nextPaymentDate).toLocaleDateString() : 'No payment on file'}</Text>
        </View>
      </View>
      <Text style={styles.note}>{DEMO_COPY.score}</Text>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={nextLabel}
        style={styles.button}
        onPress={onNext}
      >
        <Text style={styles.buttonText}>{nextLabel}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 18,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  kicker: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: colors.textSecondary,
  },
  row: { flexDirection: 'row', gap: 12 },
  block: { flex: 1, gap: 4 },
  label: { fontSize: 13, color: colors.textSecondary },
  value: { fontSize: 32, fontWeight: '800', color: colors.text },
  meta: { fontSize: 13, color: colors.textSecondary },
  note: { fontSize: 13, lineHeight: 18, color: colors.textSecondary },
  button: {
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: 16, fontWeight: '800', color: colors.black },
});
