import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../../components/ui/Screen';
import { Text } from '../../components/ui/Text';
import { CardForm } from '../../components/cards/CardForm';
import { useCards } from '../../hooks/useCards';
import { Colors, Spacing } from '../../constants/theme';
import { CreateCardInput } from '../../lib/types';

export default function CreateScreen() {
  const router = useRouter();
  const { createCard, stats } = useCards();

  const handleSubmit = async (input: CreateCardInput) => {
    await createCard(input);
    router.replace('/(app)/');
  };

  return (
    <Screen padded={false}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text variant="overline" color={Colors.textMuted}>
            New Card
          </Text>
          <Text variant="heading1">Issue a card</Text>
          <Text variant="body" color={Colors.textSecondary}>
            Your partner will see this in their deck and can choose when to redeem it.
          </Text>
        </View>

        {/* Ratio status */}
        <View style={styles.ratioStatus}>
          <View style={styles.ratioRow}>
            <View style={styles.ratioItem}>
              <Text variant="caption" color={Colors.textMuted}>
                Service
              </Text>
              <Text variant="heading3" color={Colors.service}>
                {stats.serviceCount}
              </Text>
            </View>
            <View style={styles.ratioDivider} />
            <View style={styles.ratioItem}>
              <Text variant="caption" color={Colors.textMuted}>
                Intimacy
              </Text>
              <Text variant="heading3" color={Colors.intimacy}>
                {stats.intimacyCount}
              </Text>
            </View>
            <View style={styles.ratioDivider} />
            <View style={styles.ratioItem}>
              <Text variant="caption" color={Colors.textMuted}>
                Total
              </Text>
              <Text variant="heading3">{stats.total}</Text>
            </View>
          </View>
        </View>

        <CardForm
          stats={stats}
          onSubmit={handleSubmit}
          onCancel={() => router.back()}
        />
      </ScrollView>
    </Screen>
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
  ratioStatus: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.divider,
    padding: Spacing.lg,
  },
  ratioRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  ratioItem: {
    alignItems: 'center',
    gap: 4,
  },
  ratioDivider: {
    width: 1,
    height: 32,
    backgroundColor: Colors.divider,
  },
});
