import { Text, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '@/constants/colors';

export default function FeatureUnavailable({
  title,
  envName,
}: {
  title: string;
  envName: string;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + 32 }]}>
      <Text accessibilityRole="header" style={styles.title}>{title} is turned off</Text>
      <Text style={styles.body}>
        This area stays hidden until {envName} is set to true. The rest of Loan Agent keeps working on this device.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 12,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.textSecondary,
  },
});
