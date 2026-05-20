import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '../../components/ui/Screen';
import { Text } from '../../components/ui/Text';
import { Button } from '../../components/ui/Button';
import { OTPInput } from '../../components/auth/OTPInput';
import { useAuth } from '../../hooks/useAuth';
import { Colors, Spacing } from '../../constants/theme';

const OTP_LENGTH = 6;

export default function VerifyScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email: string }>();
  const { verifyOTP, sendOTP } = useAuth();

  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [resent, setResent] = useState(false);

  const handleVerify = async () => {
    if (otp.length < OTP_LENGTH) return;
    setError('');
    setLoading(true);
    try {
      await verifyOTP(email, otp);
      // Auth state listener in useAuth will handle redirect
    } catch (err: any) {
      setError('Invalid or expired code. Please try again.');
      setOtp('');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError('');
    try {
      await sendOTP(email);
      setResent(true);
      setTimeout(() => setResent(false), 4000);
    } catch (err: any) {
      setError('Could not resend code. Try again.');
    } finally {
      setResending(false);
    }
  };

  // Auto-submit when all digits entered
  const handleOTPChange = (value: string) => {
    setOtp(value);
    setError('');
    if (value.length === OTP_LENGTH) {
      setTimeout(handleVerify, 100);
    }
  };

  return (
    <Screen padded={false}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.kav}>
        <View style={styles.inner}>
          <View style={styles.header}>
            <Button
              label="← Back"
              variant="ghost"
              onPress={() => router.back()}
              size="sm"
              style={styles.back}
            />
          </View>

          <View style={styles.content}>
            <View style={styles.hero}>
              <Text variant="heading1">Check your email</Text>
              <Text variant="body" color={Colors.textSecondary} style={styles.subtitle}>
                Enter the 6-digit code sent to{'\n'}
                <Text variant="body" color={Colors.gold}>
                  {email}
                </Text>
              </Text>
            </View>

            <OTPInput
              value={otp}
              onChange={handleOTPChange}
              disabled={loading}
              autoFocus
            />

            {error ? (
              <Text variant="caption" color={Colors.error} align="center">
                {error}
              </Text>
            ) : null}

            {resent && (
              <Text variant="caption" color={Colors.success} align="center">
                New code sent!
              </Text>
            )}

            <Button
              label={loading ? 'Verifying…' : 'Verify'}
              onPress={handleVerify}
              loading={loading}
              disabled={otp.length < OTP_LENGTH}
              fullWidth
              size="lg"
            />

            <Button
              label={resending ? 'Sending…' : "Didn't get it? Resend"}
              variant="ghost"
              onPress={handleResend}
              loading={resending}
              size="sm"
              style={styles.resend}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  kav: { flex: 1 },
  inner: {
    flex: 1,
    paddingHorizontal: Spacing['2xl'],
  },
  header: {
    paddingTop: Spacing.lg,
  },
  back: {
    alignSelf: 'flex-start',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing['2xl'],
  },
  hero: {
    gap: Spacing.md,
  },
  subtitle: {
    lineHeight: 24,
  },
  resend: {
    alignSelf: 'center',
  },
});
