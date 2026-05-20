import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen } from '../../components/ui/Screen';
import { Text } from '../../components/ui/Text';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../hooks/useAuth';
import { Colors, Spacing } from '../../constants/theme';

export default function LoginScreen() {
  const router = useRouter();
  const { sendOTP } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const handleContinue = async () => {
    if (!isValidEmail) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await sendOTP(email.trim().toLowerCase());
      router.push({ pathname: '/(auth)/verify', params: { email: email.trim().toLowerCase() } });
    } catch (err: any) {
      setError(err.message ?? 'Failed to send code. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen padded={false}>
      <LinearGradient
        colors={[Colors.goldSubtle, Colors.background]}
        style={styles.gradient}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.35 }}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.kav}
      >
        <View style={styles.inner}>
          {/* Brand */}
          <View style={styles.brand}>
            <Text variant="display" color={Colors.gold} style={styles.wordmark}>
              After Dark
            </Text>
            <Text variant="body" color={Colors.textSecondary} align="center" style={styles.tagline}>
              Private cards for you and your partner
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Input
              label="Email"
              placeholder="your@email.com"
              value={email}
              onChangeText={(t) => { setEmail(t); setError(''); }}
              keyboardType="email-address"
              autoComplete="email"
              returnKeyType="go"
              onSubmitEditing={handleContinue}
              autoFocus
              error={error}
            />

            <Button
              label="Continue with Email"
              onPress={handleContinue}
              loading={loading}
              disabled={!isValidEmail}
              fullWidth
              size="lg"
            />

            <Text variant="caption" align="center" color={Colors.textMuted}>
              We'll send a one-time code to your email.{'\n'}No password needed.
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%',
  },
  kav: {
    flex: 1,
  },
  inner: {
    flex: 1,
    paddingHorizontal: Spacing['2xl'],
    justifyContent: 'center',
    gap: Spacing['4xl'],
  },
  brand: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  wordmark: {
    letterSpacing: 3,
  },
  tagline: {
    maxWidth: 240,
  },
  form: {
    gap: Spacing.lg,
  },
});
