import { Stack } from 'expo-router';

export default function SettingsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="accounts" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="security" />
      <Stack.Screen name="preferences" />
      <Stack.Screen name="data" />
      <Stack.Screen name="help" />
      <Stack.Screen name="contact" />
      <Stack.Screen name="terms" />
      <Stack.Screen name="resources" />
      <Stack.Screen name="chat" />
      <Stack.Screen name="sessions" />
      <Stack.Screen name="privacy" />
      <Stack.Screen name="payment-method" />
      <Stack.Screen name="credit-bureau" />
    </Stack>
  );
}
