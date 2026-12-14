import { Stack } from 'expo-router';
import FeatureUnavailable from '@/components/FeatureUnavailable';
import { featureFlags } from '@/lib/features';

export default function P2PLayout() {
  if (!featureFlags.p2p) {
    return <FeatureUnavailable title="Peer-to-peer lending" envName="EXPO_PUBLIC_FEATURE_P2P" />;
  }
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="portfolio" />
      <Stack.Screen name="withdraw" options={{ presentation: 'modal' }} />
      <Stack.Screen name="add-funds" options={{ presentation: 'modal' }} />
      <Stack.Screen name="send" options={{ presentation: 'modal' }} />
      <Stack.Screen name="request-loan" />
    </Stack>
  );
}
