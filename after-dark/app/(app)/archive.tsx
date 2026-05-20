import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Screen } from '../../components/ui/Screen';
import { Text } from '../../components/ui/Text';
import { CardItem } from '../../components/cards/CardItem';
import { useCards } from '../../hooks/useCards';
import { Colors, Spacing, BorderRadius } from '../../constants/theme';
import { Card, CardStatus } from '../../lib/types';

type Filter = 'all' | 'redeemed' | 'archived';

export default function ArchiveScreen() {
  const { archivedCards } = useCards();
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = archivedCards.filter((c) => {
    if (filter === 'all') return true;
    return c.status === filter;
  });

  const redeemedCount = archivedCards.filter((c) => c.status === 'redeemed').length;
  const archivedCount = archivedCards.filter((c) => c.status === 'archived').length;

  return (
    <Screen padded={false}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text variant="overline" color={Colors.textMuted}>
            History
          </Text>
          <Text variant="heading1">Archive</Text>
          <Text variant="body" color={Colors.textSecondary}>
            All redeemed and manually archived cards.
          </Text>
        </View>

        {/* Stats row */}
        {archivedCards.length > 0 && (
          <View style={styles.statsRow}>
            <StatChip label="Redeemed" count={redeemedCount} color={Colors.service} />
            <StatChip label="Archived" count={archivedCount} color={Colors.textMuted} />
          </View>
        )}

        {/* Filter tabs */}
        {archivedCards.length > 0 && (
          <View style={styles.filters}>
            {(['all', 'redeemed', 'archived'] as Filter[]).map((f) => (
              <TouchableOpacity
                key={f}
                onPress={() => setFilter(f)}
                style={[styles.filterTab, filter === f && styles.filterTabActive]}
              >
                <Text
                  variant="label"
                  color={filter === f ? Colors.gold : Colors.textMuted}
                  style={styles.filterLabel}
                >
                  {f === 'all' ? 'All' : f === 'redeemed' ? 'Redeemed' : 'Archived'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Cards */}
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text variant="heading2" color={Colors.goldMuted} align="center">
              ◎
            </Text>
            <Text variant="bodySmall" color={Colors.textMuted} align="center">
              {archivedCards.length === 0
                ? 'No archived cards yet.\nCards appear here when redeemed or archived.'
                : 'No cards match this filter.'}
            </Text>
          </View>
        ) : (
          <View style={styles.cards}>
            {filtered.map((card, index) => (
              <CardItem key={card.id} card={card} index={index} archived />
            ))}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

function StatChip({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <View style={styles.statChip}>
      <Text variant="heading3" color={color}>
        {count}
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
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statChip: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.divider,
    padding: Spacing.lg,
    gap: 4,
    alignItems: 'center',
  },
  filters: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.divider,
    padding: 4,
    gap: 4,
  },
  filterTab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: Colors.goldSubtle,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  filterLabel: {
    fontSize: 12,
  },
  cards: {
    gap: 0,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: Spacing['4xl'],
    gap: Spacing.md,
  },
});
