import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import colors from '@/constants/colors';
import { explainOffer, type OfferFacts } from '@/lib/offerCopy';

export default function OfferExplanation({
  offer,
  creditScore,
}: {
  offer: OfferFacts;
  creditScore: number;
}) {
  const router = useRouter();
  const copy = explainOffer(offer, creditScore);
  return (
    <View style={styles.box}>
      <Text style={styles.line}>{copy.monthly}</Text>
      <Text style={styles.line}>{copy.interest}</Text>
      {copy.betterRate.map((tip) => (
        <Text key={tip} style={styles.tip}>{tip}</Text>
      ))}
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Open the loan simulator with these ideas"
        style={styles.link}
        onPress={() => router.push('/loan-simulator' as never)}
      >
        <Text style={styles.linkText}>Try a better rate in the simulator</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    gap: 6,
    marginBottom: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.surfaceSecondary,
  },
  line: { fontSize: 14, lineHeight: 20, color: colors.text },
  tip: { fontSize: 13, lineHeight: 18, color: colors.textSecondary },
  link: { minHeight: 44, justifyContent: 'center' },
  linkText: { fontSize: 14, fontWeight: '700', color: colors.secondary },
});
