import { Text, View, StyleSheet } from 'react-native';
import colors from '@/constants/colors';

export default function DemoNotice({ message, flush = false }: { message: string; flush?: boolean }) {
  return (
    <View
      accessibilityRole="text"
      style={[styles.banner, flush && styles.flush]}
    >
      <Text style={styles.kicker}>DEMO</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: colors.demoBackground,
    borderWidth: 1,
    borderColor: colors.demoBorder,
    gap: 4,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: colors.demoText,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    color: colors.demoText,
  },
  flush: {
    marginHorizontal: 0,
  },
});
