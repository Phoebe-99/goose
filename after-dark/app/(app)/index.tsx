import React, { useState } from 'react';
import { View, ScrollView, Modal, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Screen } from '../../components/ui/Screen';
import { Text } from '../../components/ui/Text';
import { Button } from '../../components/ui/Button';
import { CardDeck } from '../../components/cards/CardDeck';
import { CategoryBadge, StatusBadge } from '../../components/cards/CardBadge';
import { useStore } from '../../store/useStore';
import { useCards } from '../../hooks/useCards';
import { Colors, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { Card } from '../../lib/types';

export default function HomeScreen() {
  const profile = useStore((s) => s.profile);
  const partner = useStore((s) => s.partner);
  const couple = useStore((s) => s.couple);
  const { activeCards, stats, redeemCard, archiveCard } = useCards();

  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const greeting = getGreeting();
  const displayName = profile?.display_name ?? profile?.email?.split('@')[0] ?? 'you';
  const partnerName = partner?.display_name ?? partner?.email?.split('@')[0] ?? 'Partner';

  const handleRedeem = async () => {
    if (!selectedCard) return;
    Alert.alert(
      'Redeem card?',
      `"${selectedCard.title}" will be marked as redeemed and moved to your archive.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Redeem',
          style: 'default',
          onPress: async () => {
            setActionLoading(true);
            try {
              await redeemCard(selectedCard.id);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              setSelectedCard(null);
            } catch (e: any) {
              Alert.alert('Error', e.message);
            } finally {
              setActionLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleArchive = async () => {
    if (!selectedCard) return;
    Alert.alert(
      'Archive card?',
      `"${selectedCard.title}" will be archived without being redeemed.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Archive',
          style: 'destructive',
          onPress: async () => {
            setActionLoading(true);
            try {
              await archiveCard(selectedCard.id);
              setSelectedCard(null);
            } catch (e: any) {
              Alert.alert('Error', e.message);
            } finally {
              setActionLoading(false);
            }
          },
        },
      ]
    );
  };

  const canRedeem = selectedCard?.issued_by !== profile?.id;

  return (
    <Screen padded={false}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text variant="overline">{greeting}</Text>
            <Text variant="heading2">{displayName}</Text>
          </View>
          {couple?.is_active && (
            <View style={styles.partnerChip}>
              <View style={styles.partnerDot} />
              <Text variant="caption" color={Colors.gold}>
                {partnerName}
              </Text>
            </View>
          )}
        </View>

        {/* Deck */}
        <CardDeck
          cards={activeCards}
          stats={stats}
          onCardPress={setSelectedCard}
        />
      </ScrollView>

      {/* Card Detail Modal */}
      <Modal
        visible={!!selectedCard}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedCard(null)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalDismiss} onPress={() => setSelectedCard(null)} />
          {selectedCard && (
            <View style={styles.modalSheet}>
              <View style={styles.modalHandle} />

              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <CategoryBadge category={selectedCard.category} />
                </View>

                <Text variant="heading2">{selectedCard.title}</Text>

                {selectedCard.description ? (
                  <Text variant="body" color={Colors.textSecondary}>
                    {selectedCard.description}
                  </Text>
                ) : null}

                <View style={styles.modalMeta}>
                  <Text variant="caption">
                    Issued by{' '}
                    <Text variant="caption" color={Colors.textPrimary}>
                      {selectedCard.issued_by === profile?.id
                        ? 'you'
                        : selectedCard.issuer?.display_name ?? 'Partner'}
                    </Text>
                  </Text>
                  <Text variant="caption">
                    {new Date(selectedCard.created_at).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </Text>
                </View>

                <View style={styles.modalActions}>
                  {canRedeem ? (
                    <Button
                      label="Redeem This Card"
                      onPress={handleRedeem}
                      loading={actionLoading}
                      fullWidth
                      size="lg"
                    />
                  ) : (
                    <View style={styles.ownCardNote}>
                      <Text variant="caption" color={Colors.textMuted} align="center">
                        You issued this card — your partner redeems it.
                      </Text>
                    </View>
                  )}
                  <Button
                    label="Archive"
                    variant="ghost"
                    onPress={handleArchive}
                    loading={actionLoading && !canRedeem}
                    size="sm"
                    style={styles.archiveBtn}
                  />
                </View>
              </View>
            </View>
          )}
        </View>
      </Modal>
    </Screen>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  partnerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.goldSubtle,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  partnerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.gold,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalDismiss: {
    flex: 1,
    backgroundColor: Colors.overlay,
  },
  modalSheet: {
    backgroundColor: Colors.card,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    borderTopWidth: 1,
    borderColor: Colors.divider,
    ...Shadows.card,
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.divider,
    alignSelf: 'center',
    marginTop: Spacing.md,
  },
  modalContent: {
    padding: Spacing['2xl'],
    paddingBottom: Spacing['4xl'],
    gap: Spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalMeta: {
    gap: Spacing.xs,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  modalActions: {
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  ownCardNote: {
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  archiveBtn: {
    alignSelf: 'center',
  },
});
