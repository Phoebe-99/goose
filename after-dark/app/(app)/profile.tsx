import React, { useState } from 'react';
import { View, ScrollView, Alert, StyleSheet, Share } from 'react-native';
import { Screen } from '../../components/ui/Screen';
import { Text } from '../../components/ui/Text';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useStore } from '../../store/useStore';
import { useAuth } from '../../hooks/useAuth';
import { useCards } from '../../hooks/useCards';
import { Colors, Spacing, BorderRadius } from '../../constants/theme';

export default function ProfileScreen() {
  const profile = useStore((s) => s.profile);
  const partner = useStore((s) => s.partner);
  const couple = useStore((s) => s.couple);
  const { signOut, updateDisplayName } = useAuth();
  const { stats, archivedCards } = useCards();

  const [name, setName] = useState(profile?.display_name ?? '');
  const [saving, setSaving] = useState(false);
  const [nameError, setNameError] = useState('');
  const [signingOut, setSigningOut] = useState(false);

  const handleSaveName = async () => {
    if (!name.trim()) {
      setNameError('Name cannot be empty.');
      return;
    }
    setSaving(true);
    setNameError('');
    try {
      await updateDisplayName(name.trim());
    } catch (e: any) {
      setNameError(e.message ?? 'Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert('Sign out?', 'You can sign back in anytime with your email.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          setSigningOut(true);
          await signOut();
        },
      },
    ]);
  };

  const handleShareCode = async () => {
    if (!couple?.invite_code) return;
    await Share.share({
      message: `Join me on After Dark! Use invite code: ${couple.invite_code}`,
    });
  };

  return (
    <Screen padded={false}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text variant="overline" color={Colors.textMuted}>
            Account
          </Text>
          <Text variant="heading1">Profile</Text>
        </View>

        {/* Name */}
        <Section title="Display Name">
          <Input
            placeholder="Your name"
            value={name}
            onChangeText={(t) => { setName(t); setNameError(''); }}
            autoCapitalize="words"
            maxLength={40}
            returnKeyType="done"
            onSubmitEditing={handleSaveName}
            error={nameError}
          />
          {name.trim() !== (profile?.display_name ?? '') && (
            <Button
              label="Save"
              onPress={handleSaveName}
              loading={saving}
              size="sm"
              style={styles.saveBtn}
            />
          )}
        </Section>

        {/* Email */}
        <Section title="Email">
          <Text variant="body" color={Colors.textSecondary}>
            {profile?.email}
          </Text>
        </Section>

        {/* Partner */}
        <Section title="Partner">
          {couple?.is_active && partner ? (
            <View style={styles.partnerRow}>
              <View style={styles.partnerInfo}>
                <Text variant="body">
                  {partner.display_name ?? partner.email?.split('@')[0]}
                </Text>
                <Text variant="caption">{partner.email}</Text>
              </View>
              <View style={styles.connectedBadge}>
                <Text variant="caption" color={Colors.service}>
                  Connected
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.waitingRow}>
              <Text variant="body" color={Colors.textSecondary}>
                Waiting for partner to join…
              </Text>
              {couple?.invite_code && (
                <Button
                  label={`Share code: ${couple.invite_code}`}
                  variant="secondary"
                  onPress={handleShareCode}
                  size="sm"
                />
              )}
            </View>
          )}
        </Section>

        {/* Stats */}
        <Section title="Your Deck">
          <View style={styles.statsGrid}>
            <StatItem label="Active" value={stats.total} />
            <StatItem label="Service" value={stats.serviceCount} color={Colors.service} />
            <StatItem label="Intimacy" value={stats.intimacyCount} color={Colors.intimacy} />
            <StatItem label="Archived" value={archivedCards.length} color={Colors.textMuted} />
          </View>
        </Section>

        {/* Phase 2 placeholder — Apple Wallet */}
        <Section title="Wallet (Coming Soon)">
          <View style={styles.walletPlaceholder}>
            <Text variant="caption" color={Colors.textMuted}>
              Apple Wallet integration is coming in Phase 2.{'\n'}
              Your cards will be exportable as Passes.
            </Text>
          </View>
        </Section>

        {/* Sign out */}
        <Button
          label="Sign Out"
          variant="danger"
          onPress={handleSignOut}
          loading={signingOut}
          fullWidth
          style={styles.signOut}
        />
      </ScrollView>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="overline" color={Colors.textMuted}>
        {title}
      </Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

function StatItem({ label, value, color }: { label: string; value: number; color?: string }) {
  return (
    <View style={styles.statItem}>
      <Text variant="heading2" color={color ?? Colors.textPrimary}>
        {value}
      </Text>
      <Text variant="caption">{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: {
    paddingHorizontal: Spacing['2xl'],
    paddingTop: Spacing.xl,
    paddingBottom: Spacing['5xl'],
    gap: Spacing['2xl'],
  },
  header: {
    gap: Spacing.sm,
  },
  section: {
    gap: Spacing.sm,
  },
  sectionCard: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.divider,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  saveBtn: {
    alignSelf: 'flex-start',
  },
  partnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  partnerInfo: {
    gap: 2,
  },
  connectedBadge: {
    backgroundColor: Colors.serviceDim,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
    borderColor: Colors.serviceBorder,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
  },
  waitingRow: {
    gap: Spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    gap: 4,
  },
  walletPlaceholder: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.divider,
    borderStyle: 'dashed',
  },
  signOut: {
    marginTop: Spacing.xl,
  },
});
