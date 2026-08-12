import React from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Text } from '../ui/Text';
import { CardItem } from './CardItem';
import { Colors, Spacing } from '../../constants/theme';
import { Card, DeckStats } from '../../lib/types';

interface RatioBarProps {
  stats: DeckStats;
}

function RatioBar({ stats }: RatioBarProps) {
  const { total, serviceCount, intimacyCount, serviceRatio } = stats;
  if (total === 0) return null;

  const servicePercent = Math.round(serviceRatio * 100);
  const intimacyPercent = 100 - servicePercent;

  // Guard flex values: both segments must be > 0 or RN logs a warning
  const serviceFlex = Math.max(serviceRatio, 0.001);
  const intimacyFlex = Math.max(1 - serviceRatio, 0.001);

  return (
    <View style={styles.ratioContainer}>
      <View style={styles.ratioLabels}>
        <Text variant="overline" color={Colors.service}>
          {serviceCount} Service · {servicePercent}%
        </Text>
        <Text variant="overline" color={Colors.intimacy}>
          {intimacyPercent}% · {intimacyCount} Intimacy
        </Text>
      </View>

      <View style={styles.ratioBar}>
        <View style={[styles.ratioFill, styles.ratioService, { flex: serviceFlex }]} />
        <View style={[styles.ratioFill, styles.ratioIntimacy, { flex: intimacyFlex }]} />
      </View>
    </View>
  );
}

interface CardDeckProps {
  cards: Card[];
  stats: DeckStats;
  onCardPress: (card: Card) => void;
  archived?: boolean;
  emptyMessage?: string;
}

export function CardDeck({ cards, stats, onCardPress, archived = false, emptyMessage }: CardDeckProps) {
  if (cards.length === 0) {
    return (
      <View style={styles.empty}>
        <Text variant="heading2" color={Colors.goldMuted} align="center">
          {archived ? '◎' : '✦'}
        </Text>
        <Text variant="bodySmall" align="center" style={styles.emptyText}>
          {emptyMessage ?? (archived ? 'No archived cards yet.' : 'Your deck is empty.\nIssue your first card.')}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {!archived && <RatioBar stats={stats} />}

      <FlatList
        data={cards}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <CardItem card={item} onPress={onCardPress} index={index} archived={archived} />
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        scrollEnabled={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.lg,
  },
  list: {
    gap: 0,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing['5xl'],
    gap: Spacing.md,
  },
  emptyText: {
    opacity: 0.6,
    textAlign: 'center',
  },
  ratioContainer: {
    gap: Spacing.xs,
  },
  ratioLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratioBar: {
    flexDirection: 'row',
    height: 3,
    borderRadius: 2,
    overflow: 'hidden',
    backgroundColor: Colors.divider,
  },
  ratioFill: {
    borderRadius: 2,
  },
  ratioService: {
    backgroundColor: Colors.service,
  },
  ratioIntimacy: {
    backgroundColor: Colors.intimacy,
  },
});
