import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../ui/Text';
import { Colors, Spacing, BorderRadius } from '../../constants/theme';
import { CardCategory, CardStatus } from '../../lib/types';

interface CategoryBadgeProps {
  category: CardCategory;
  size?: 'sm' | 'md';
}

export function CategoryBadge({ category, size = 'md' }: CategoryBadgeProps) {
  const isService = category === 'service';
  return (
    <View style={[styles.base, isService ? styles.service : styles.intimacy, size === 'sm' && styles.small]}>
      <Text
        variant="overline"
        color={isService ? Colors.service : Colors.intimacy}
        style={size === 'sm' ? styles.textSmall : styles.text}
      >
        {isService ? 'Service' : 'Intimacy'}
      </Text>
    </View>
  );
}

interface StatusBadgeProps {
  status: CardStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  if (status === 'active') return null;

  return (
    <View style={[styles.base, status === 'redeemed' ? styles.redeemed : styles.archived]}>
      <Text variant="overline" color={Colors.textSecondary} style={styles.text}>
        {status === 'redeemed' ? 'Redeemed' : 'Archived'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  service: {
    backgroundColor: Colors.serviceDim,
    borderColor: Colors.serviceBorder,
  },
  intimacy: {
    backgroundColor: Colors.intimacyDim,
    borderColor: Colors.intimacyBorder,
  },
  redeemed: {
    backgroundColor: Colors.surface,
    borderColor: Colors.divider,
  },
  archived: {
    backgroundColor: Colors.surface,
    borderColor: Colors.divider,
  },
  text: {
    fontSize: 10,
  },
  small: {
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
  },
  textSmall: {
    fontSize: 9,
  },
});
