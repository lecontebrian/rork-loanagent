import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Alert } from 'react-native';
import { Apple, Chrome } from 'lucide-react-native';
import colors from '@/constants/colors';
import { services } from '@/lib/config';
import { ICON_SIZES, ICON_STROKE, PremiumIconContainer } from '@/components/PremiumIcon';

interface SocialProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
}

interface SocialAuthButtonsProps {
  type?: 'signup' | 'login';
  onContinue?: (profile: SocialProfile) => void;
}

export default function SocialAuthButtons({ onContinue }: SocialAuthButtonsProps) {
  const continueDemo = (provider: 'Google' | 'Apple', profile: SocialProfile, configured: boolean) => {
    Alert.alert(
      `${provider} Sign-In`,
      configured
        ? `${provider} client settings are present, but this build does not complete the OAuth handshake. You can continue with a demo profile stored only on this device.`
        : `${provider} sign-in needs a client id and a development build. You can continue with a demo profile stored only on this device.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Use demo profile', onPress: () => onContinue?.(profile) },
      ]
    );
  };

  const handleGoogleLogin = () => {
    continueDemo('Google', {
      firstName: 'Alex',
      lastName: 'Rivera',
      email: 'alex.rivera@gmail.com',
      phone: '4155550148',
      dateOfBirth: '03/14/1992',
    }, services.googleAuth);
  };

  const handleAppleLogin = () => {
    continueDemo('Apple', {
      firstName: 'Jordan',
      lastName: 'Lee',
      email: 'jordan.lee@icloud.com',
      phone: '4155550199',
      dateOfBirth: '11/02/1988',
    }, services.appleAuth);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.button} 
        onPress={handleGoogleLogin}
        activeOpacity={0.8}
      >
        <PremiumIconContainer icon={Chrome} color={colors.text} size={ICON_SIZES.action} strokeWidth={ICON_STROKE.regular} containerSize={30} radius={10} backgroundColor="rgba(255, 255, 255, 0.06)" borderColor="rgba(255, 255, 255, 0.08)" />
        <Text style={styles.buttonText}>Continue with Google</Text>
      </TouchableOpacity>

      {Platform.OS === 'ios' && (
        <TouchableOpacity 
          style={styles.button} 
          onPress={handleAppleLogin}
          activeOpacity={0.8}
        >
          <PremiumIconContainer icon={Apple} color={colors.text} size={ICON_SIZES.action} strokeWidth={ICON_STROKE.regular} containerSize={30} radius={10} backgroundColor="rgba(255, 255, 255, 0.06)" borderColor="rgba(255, 255, 255, 0.08)" />
          <Text style={styles.buttonText}>Continue with Apple</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    marginTop: 24,
    width: '100%',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: colors.text,
  },
});
