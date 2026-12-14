import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { User, Mail, Phone, Calendar, Lock, Check, ArrowLeft } from 'lucide-react-native';
import colors from '@/constants/colors';
import SocialAuthButtons from '@/components/SocialAuthButtons';
import { readSupabaseSettings, signUpOrIn } from '@/lib/supabaseSync';
import BrandEmblem from '@/components/BrandEmblem';
import { EM, GlossyButton, ScreenBackdrop } from '@/components/emerald';
import { GhostButton } from '@/components/emeraldChrome';

export default function SignupScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string }>();
  const [mode, setMode] = useState<'signup' | 'signin'>(params.mode === 'signin' ? 'signin' : 'signup');
  const supabaseOn = readSupabaseSettings().enabled;
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(true);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [formData, setFormData] = useState<{
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    dateOfBirth: string;
  }>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
  });


  const handleContinue = async () => {
    if (supabaseOn) {
      if (password.length < 6) {
        Alert.alert('Password', 'Use at least 6 characters.');
        return;
      }
      setBusy(true);
      const result = await signUpOrIn(formData.email, password);
      setBusy(false);
      if (!result.ok) {
        Alert.alert('Account', result.message);
        return;
      }
    }
    router.push({
      pathname: '/onboarding/profile-setup' as any,
      params: {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        dateOfBirth: formData.dateOfBirth,
      },
    });
  };

  const strength = password.length >= 10 ? 4 : password.length >= 8 ? 3 : password.length >= 6 ? 2 : password.length > 0 ? 1 : 0;
  const isFormValid = mode === 'signin'
    ? Boolean(formData.email) && (!supabaseOn || password.length >= 6) && !busy
    : Boolean(formData.firstName && formData.lastName && formData.email && formData.phone && agreed) && (!supabaseOn || password.length >= 6) && !busy;

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenBackdrop>
      <KeyboardAvoidingView style={styles.keyboardView} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <TouchableOpacity onPress={() => router.back()} style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', marginTop: 8 }}>
            <ArrowLeft color={colors.text} size={20} />
          </TouchableOpacity>
          <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700', marginTop: 12 }}>{mode === 'signin' ? 'Sign in' : 'Create Account'}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
            <BrandEmblem size={36} />
            <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700' }}>Loan Agent</Text>
          </View>
          <Text style={styles.title}>{mode === 'signin' ? 'Welcome back' : 'Create your account'}</Text>
          <Text style={styles.description}>
            {mode === 'signin' ? 'Sign in to pick up where you left off.' : 'Start comparing sample loan offers in minutes.'}
          </Text>
          <View style={styles.form}>
            {mode === 'signup' ? (
              <>
                <InputField icon={<User color={colors.textSecondary} size={18} />} label="First name" placeholder="Jordan" testID="signup-first-name" value={formData.firstName} onChangeText={(text) => setFormData({ ...formData, firstName: text })} />
                <InputField icon={<User color={colors.textSecondary} size={18} />} label="Last name" placeholder="Sample" testID="signup-last-name" value={formData.lastName} onChangeText={(text) => setFormData({ ...formData, lastName: text })} />
              </>
            ) : null}
            <InputField icon={<Mail color={colors.textSecondary} size={18} />} label="Email" placeholder="you@example.com" testID="signup-email" value={formData.email} onChangeText={(text) => setFormData({ ...formData, email: text })} keyboardType="email-address" autoCapitalize="none" />
            <InputField icon={<Lock color={colors.textSecondary} size={18} />} label="Password" placeholder="••••••••••" value={password} onChangeText={setPassword} autoCapitalize="none" secureTextEntry />
            {mode === 'signup' ? (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 }}>
                  {[0, 1, 2, 3].map((bar) => (
                    <View key={bar} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: bar < strength ? EM.green : 'rgba(255,255,255,0.12)' }} />
                  ))}
                  <Text style={{ color: EM.glow, fontSize: 11.5, fontWeight: '600', marginLeft: 4 }}>{strength >= 3 ? 'Strong' : strength >= 2 ? 'Okay' : strength ? 'Weak' : ' '}</Text>
                </View>
                <InputField icon={<Phone color={colors.textSecondary} size={18} />} label="Phone" placeholder="(555) 123-4567" testID="signup-phone" value={formData.phone} onChangeText={(text) => setFormData({ ...formData, phone: text })} keyboardType="phone-pad" />
                <InputField icon={<Calendar color={colors.textSecondary} size={18} />} label="Date of birth" placeholder="MM/DD/YYYY" testID="signup-dob" value={formData.dateOfBirth} onChangeText={(text) => setFormData({ ...formData, dateOfBirth: text })} />
                <TouchableOpacity onPress={() => setAgreed((value) => !value)} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginTop: 12 }}>
                  <View style={{ width: 20, height: 20, borderRadius: 6, backgroundColor: agreed ? EM.green : 'transparent', borderWidth: 1.5, borderColor: EM.accLine, alignItems: 'center', justifyContent: 'center' }}>
                    {agreed ? <Check color={EM.ink} size={13} /> : null}
                  </View>
                  <Text style={{ flex: 1, color: colors.textSecondary, fontSize: 12.5, lineHeight: 18 }}>I agree to the Terms of Service and Privacy Policy.</Text>
                </TouchableOpacity>
              </>
            ) : (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
                <TouchableOpacity onPress={() => setRemember((value) => !value)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ width: 20, height: 20, borderRadius: 6, backgroundColor: remember ? EM.green : 'transparent', borderWidth: 1.5, borderColor: EM.accLine, alignItems: 'center', justifyContent: 'center' }}>
                    {remember ? <Check color={EM.ink} size={13} /> : null}
                  </View>
                  <Text style={{ color: colors.textSecondary, fontSize: 13 }}>Remember me</Text>
                </TouchableOpacity>
                <Text style={{ color: EM.glow, fontSize: 13, fontWeight: '600' }}>Forgot password?</Text>
              </View>
            )}
          </View>
          {!supabaseOn ? <Text style={[styles.description, { marginTop: 12 }]}>This profile stays on this device until Supabase is configured.</Text> : null}
          <View style={{ marginTop: 18, opacity: isFormValid ? 1 : 0.45 }}>
            <GlossyButton label={mode === 'signin' ? 'Sign in →' : 'Create account →'} onPress={isFormValid ? handleContinue : undefined} />
          </View>
          {mode === 'signin' ? (
            <View style={{ marginTop: 10 }}>
              <GhostButton label="Sign in with Face ID" onPress={() => Alert.alert('Face ID', 'Face ID is simulated in this demo. Use email to continue.')} />
            </View>
          ) : null}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>{mode === 'signin' ? 'or continue with' : 'or sign up with'}</Text>
            <View style={styles.dividerLine} />
          </View>
          <SocialAuthButtons
            onContinue={(profile) => {
              router.push({
                pathname: '/onboarding/profile-setup',
                params: {
                  firstName: profile.firstName,
                  lastName: profile.lastName,
                  email: profile.email,
                  phone: profile.phone,
                  dateOfBirth: profile.dateOfBirth,
                },
              });
            }}
          />
          <TouchableOpacity onPress={() => setMode(mode === 'signin' ? 'signup' : 'signin')} style={{ marginTop: 18, marginBottom: 28 }}>
            <Text style={{ textAlign: 'center', color: colors.textSecondary, fontSize: 13.5 }}>
              {mode === 'signin' ? 'New to Loan Agent? ' : 'Already have an account? '}
              <Text style={{ color: colors.primaryLight, fontWeight: '700' }}>{mode === 'signin' ? 'Create account' : 'Sign in'}</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
      </ScreenBackdrop>
    </>
  );
}

function InputField({
  icon,
  label,
  ...props
}: {
  icon: React.ReactNode;
  label: string;
  placeholder: string;
  testID?: string;
  value: string;
  onChangeText: (text: string) => void;
  keyboardType?: 'default' | 'email-address' | 'phone-pad' | 'numbers-and-punctuation';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  secureTextEntry?: boolean;
}) {
  return (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={[styles.inputWrapper, props.value && styles.inputWrapperFocused]}>
        <View style={styles.inputIcon}>{icon}</View>
        <TextInput style={styles.input} placeholderTextColor={colors.textTertiary} {...props} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...colors.shadow,
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: colors.text,
    letterSpacing: -0.3,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 28,
    paddingTop: 24,
  },
  title: {
    fontSize: 27,
    fontWeight: '800' as const,
    color: colors.text,
    marginTop: 26,
    marginBottom: 6,
    letterSpacing: -0.4,
  },
  description: {
    fontSize: 14,
    fontWeight: '400' as const,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 4,
  },
  form: {
    gap: 0,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
    gap: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    fontSize: 14,
    color: colors.textTertiary,
    fontWeight: '500',
  },
  inputContainer: {
    marginTop: 12,
    gap: 6,
  },
  inputLabel: {
    fontSize: 12.5,
    fontWeight: '600' as const,
    color: colors.textSecondary,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.045)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    height: 52,
  },
  inputWrapperFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.backgroundElevated,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 0,
    fontSize: 15,
    fontWeight: '400' as const,
    color: colors.text,
    letterSpacing: -0.2,
  },
  footer: {
    paddingHorizontal: 28,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: colors.borderSecondary,
    backgroundColor: colors.background,
  },
  continueButton: {
    backgroundColor: colors.primary,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    ...colors.shadow,
  },
  continueButtonDisabled: {
    backgroundColor: colors.textQuaternary,
  },
  continueButtonText: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: colors.white,
    letterSpacing: -0.3,
  },
});
