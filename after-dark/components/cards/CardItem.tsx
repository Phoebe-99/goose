import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Text } from '../ui/Text';
import { CategoryBadge, StatusBadge } from './CardBadge';
import { Colors, BorderRadius, Spacing, Shadows, Typography } from '../../constants/theme';
import { Card } from '../../lib/types';
import { useStore } from '../../store/useStore';

interface CardItemProps {
  card: Card;
  onPress?: (card: Card) => void;
  index?: number;
  archived?: boolean;
}

export function CardItem({ card, onPress, index = 0, archived = false }: CardItemProps) {
  const profile = useStore((s) => s.profile);
  const scale = useSharedValue(1);

  const issuedByMe = card.issued_by === profile?.id;
  const isActive = card.status === 'active';

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.975, { damping: 20, stiffness: 300 });
  };
  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 20, stiffness: 300 });
  };

  const handlePress = () => {
    if (onPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress(card);
    }
  };

  const accentColor = card.category === 'service' ? Colors.service : Colors.intimacy;
  const accentBorder = card.category === 'service' ? Colors.serviceBorder : Colors.intimacyBorder;

  return (
    <Animated.View entering={FadeInDown.delay(index * 50).springify()}>
      <Animated.View style={animatedStyle}>
        <TouchableOpacity
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={1}
          disabled={!onPress}
          style={[styles.card, archived && styles.cardArchived, Shadows.card]}
        >
          {/* Left accent bar */}
          <View style={[styles.accentBar, { backgroundColor: isActive ? accentColor : Colors.divider }]} />

          <View style={styles.content}>
            <View style={styles.header}>
              <CategoryBadge category={card.category} size="sm" />
              {!isActive && <StatusBadge status={card.status} />}
            </View>

            <Text variant="heading3" style={styles.title} numberOfLines={2}>
              {card.title}
            </Text>

            {card.description ? (
              <Text variant="bodySmall" numberOfLines={3} style={styles.description}>
                {card.description}
              </Text>
            ) : null}

            <View style={styles.footer}>
              <Text variant="caption">
                {issuedByMe ? 'You issued this' : `From ${card.issuer?.display_name ?? card.issuer?.email ?? 'Partner'}`}
              </Text>
              {card.status === 'redeemed' && card.redeemed_at && (
                <Text variant="caption">
                  Redeemed {formatDate(card.redeemed_at)}
                </Text>
              )}
            </View>
          </View>

          {/* Gold shimmer corner mark for active cards */}
          {isActive && <View style={styles.cornerMark} />}
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.divider,
    flexDirection: 'row',
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  cardArchived: {
    opacity: 0.65,
  },
  accentBar: {
    width: 3,
    alignSelf: 'stretch',
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  header: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Typography.sizes.lg,
    lineHeight: Typography.sizes.lg * 1.3,
  },
  description: {
    color: Colors.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  // CSS triangles (width:0 height:0 + asymmetric borders) don't work in React
  // Native. Use a small rotated square as a subtle gold corner indicator instead.
  cornerMark: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    width: 5,
    height: 5,
    borderRadius: 1,
    backgroundColor: Colors.goldMuted,
    opacity: 0.6,
  },
});
