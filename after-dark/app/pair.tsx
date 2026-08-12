import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen } from '../components/ui/Screen';
import { Text } from '../components/ui/Text';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useCouple } from '../hooks/useCouple';
import { useStore } from '../store/useStore';
import { Colors, Spacing, BorderRadius, Shadows } from '../constants/theme';

type Mode = 'choose' | 'create' | 'join';

export default function PairScreen() {
  const router = useRouter();
  const profile = useStore((s) => s.profile);
  const couple = useStore((s) => s.couple);
  const session = useStore((s) => s.session);
  const { createCouple, joinCouple } = useCouple();

  const [mode, setMode] = useState<Mode>('choose');
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Not logged in
  if (!session || !profile) return <Redirect href="/(auth)/login" />;
  // Already paired
  if (profile.couple_id) return <Redirect href="/(app)/" />;

  const handleCreate = async () => {
    setError('');
    setLoading(true);
    try {
      await createCouple();
      // Store now has couple with invite_code — show it
      setMode('create');
    } catch (err: any) {
      setError(err.message ?? 'Failed to create couple. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (inviteCode.length < 6) {
      setError('Enter the full 6-character invite code.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await joinCouple(inviteCode);
      router.replace('/(app)/');
    } catch (err: any) {
      setError(err.message ?? 'Could not join. Double-check the code.');
    } finally {
      setLoading(false);
    }
  };

  if (mode === 'create' && couple) {
    return <InviteCodeDisplay code={couple.invite_code} onDone={() => router.replace('/(app)/')} />;
  }

  return (
    <Screen padded={false}>
      <LinearGradient
        colors={[Colors.goldSubtle, Colors.background]}
        style={styles.gradient}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.4 }}
      />

      <View style={styles.inner}>
        <View style={styles.hero}>
          <Text variant="heading1">Connect with your partner</Text>
          <Text variant="body" color={Colors.textSecondary}>
            Create a couple to start issuing cards, or enter your partner's invite code to join them.
          </Text>
        </View>

        {mode === 'choose' && (
          <View style={styles.choices}>
            <ChoiceCard
              title="Create a couple"
              subtitle="Get an invite code to share with your partner"
              onPress={() => setMode('create')}
              gold
            />
            <ChoiceCard
              title="Join a couple"
              subtitle="Enter the invite code your partner shared with you"
              onPress={() => setMode('join')}
            />
          </View>
        )}

        {mode === 'create' && !couple && (
          <View style={styles.form}>
            <Text variant="body" color={Colors.textSecondary}>
              Tap below to generate your unique invite code. Share it with your partner so they can join.
            </Text>
            {error ? <Text variant="caption" color={Colors.error}>{error}</Text> : null}
            <Button label="Generate Invite Code" onPress={handleCreate} loading={loading} fullWidth size="lg" />
            <Button label="Back" variant="ghost" onPress={() => setMode('choose')} />
          </View>
        )}

        {mode === 'join' && (
          <View style={styles.form}>
            <Input
              label="Invite Code"
              placeholder="ABC123"
              value={inviteCode}
              onChangeText={(t) => { setInviteCode(t.toUpperCase()); setError(''); }}
              autoCapitalize="characters"
              maxLength={6}
              returnKeyType="go"
              onSubmitEditing={handleJoin}
              autoFocus
              error={error}
              inputStyle={styles.codeInput}
            />
            <Button
              label="Join Partner"
              onPress={handleJoin}
              loading={loading}
              disabled={inviteCode.length < 6}
              fullWidth
              size="lg"
            />
            <Button label="Back" variant="ghost" onPress={() => setMode('choose')} />
          </View>
        )}
      </View>
    </Screen>
  );
}

function InviteCodeDisplay({ code, onDone }: { code: string; onDone: () => void }) {
  return (
    <Screen padded={false}>
      <View style={styles.inner}>
        <View style={styles.hero}>
          <Text variant="heading1">Your invite code</Text>
          <Text variant="body" color={Colors.textSecondary}>
            Share this with your partner. They'll enter it to join your couple.
          </Text>
        </View>

        <View style={[styles.codeBox, Shadows.gold]}>
          <LinearGradient
            colors={[Colors.goldSubtle, Colors.surface]}
            style={styles.codeBoxGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          <Text variant="caption" color={Colors.gold} align="center">
            INVITE CODE
          </Text>
          <Text variant="display" color={Colors.gold} align="center" style={styles.codeText}>
            {code}
          </Text>
          <Text variant="caption" color={Colors.textMuted} align="center">
            Waiting for your partner to join…
          </Text>
        </View>

        <Button label="I've shared it — continue" onPress={onDone} fullWidth size="lg" />
      </View>
    </Screen>
  );
}

interface ChoiceCardProps {
  title: string;
  subtitle: string;
  onPress: () => void;
  gold?: boolean;
}

function ChoiceCard({ title, subtitle, onPress, gold }: ChoiceCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.choiceCard, gold && styles.choiceCardGold, gold ? Shadows.goldSubtle : null]}
    >
      <Text variant="heading3" color={gold ? Colors.gold : Colors.textPrimary}>
        {title}
      </Text>
      <Text variant="bodySmall" color={Colors.textSecondary}>
        {subtitle}
      </Text>
      <Text variant="body" color={gold ? Colors.gold : Colors.textSecondary} style={styles.choiceArrow}>
        →
      </Text>
    </TouchableOpacity>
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
  inner: {
    flex: 1,
    paddingHorizontal: Spacing['2xl'],
    justifyContent: 'center',
    gap: Spacing['3xl'],
  },
  hero: {
    gap: Spacing.md,
  },
  choices: {
    gap: Spacing.md,
  },
  choiceCard: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.divider,
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  choiceCardGold: {
    borderColor: Colors.goldBorder,
    backgroundColor: Colors.goldSubtle,
  },
  choiceArrow: {
    alignSelf: 'flex-end',
    marginTop: Spacing.sm,
  },
  form: {
    gap: Spacing.lg,
  },
  codeInput: {
    fontSize: 24,
    letterSpacing: 6,
    textAlign: 'center',
    fontWeight: '700',
  },
  codeBox: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    padding: Spacing['3xl'],
    gap: Spacing.md,
    alignItems: 'center',
    overflow: 'hidden',
  },
  codeBoxGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  codeText: {
    letterSpacing: 8,
  },
});
