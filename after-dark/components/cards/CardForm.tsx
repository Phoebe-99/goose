import React, { useState } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from '../ui/Text';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { CategoryBadge } from './CardBadge';
import { Colors, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { CardCategory, CreateCardInput, DeckStats } from '../../lib/types';

interface CardFormProps {
  stats: DeckStats;
  onSubmit: (input: CreateCardInput) => Promise<void>;
  onCancel: () => void;
}

export function CardForm({ stats, onSubmit, onCancel }: CardFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CardCategory>('service');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isIntimacyBlocked = !stats.canAddIntimacy;

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError('Title is required.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await onSubmit({ title: title.trim(), description: description.trim(), category });
    } catch (err: any) {
      setError(err.message ?? 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Category selector */}
      <View style={styles.section}>
        <Text variant="overline" style={styles.sectionLabel}>
          Category
        </Text>
        <View style={styles.categoryRow}>
          <CategoryButton
            label="Service"
            category="service"
            selected={category === 'service'}
            onPress={() => setCategory('service')}
          />
          <CategoryButton
            label="Intimacy"
            category="intimacy"
            selected={category === 'intimacy'}
            onPress={() => {
              if (!isIntimacyBlocked) setCategory('intimacy');
            }}
            disabled={isIntimacyBlocked}
          />
        </View>

        {isIntimacyBlocked && (
          <Text variant="caption" color={Colors.intimacy} style={styles.ratioNote}>
            {/* Correct formula: need N service cards so that (intimacy+1)/(total+N+1) ≤ 0.30
                N = ceil((intimacyCount+1)/0.30 - total - 1), min 1 */}
            Add {Math.max(1, Math.ceil((stats.intimacyCount + 1) / 0.3 - stats.total - 1))} more service card(s) before issuing an intimacy card.
          </Text>
        )}

        {category === 'intimacy' && !isIntimacyBlocked && stats.intimacySlotsRemaining > 0 && (
          <Text variant="caption" color={Colors.textMuted} style={styles.ratioNote}>
            {stats.intimacySlotsRemaining} intimacy slot{stats.intimacySlotsRemaining !== 1 ? 's' : ''} remaining at current ratio.
          </Text>
        )}
      </View>

      {/* Title */}
      <Input
        label="Title"
        placeholder="e.g. Breakfast in bed, Movie night of my choice…"
        value={title}
        onChangeText={setTitle}
        autoCapitalize="sentences"
        maxLength={80}
        returnKeyType="next"
      />

      {/* Description */}
      <Input
        label="Description (optional)"
        placeholder="Add details, conditions, or a personal note…"
        value={description}
        onChangeText={setDescription}
        autoCapitalize="sentences"
        multiline
        numberOfLines={3}
        maxLength={400}
      />

      {error ? (
        <Text variant="caption" color={Colors.error}>
          {error}
        </Text>
      ) : null}

      <View style={styles.actions}>
        <Button label="Cancel" variant="ghost" onPress={onCancel} style={styles.actionBtn} />
        <Button
          label="Issue Card"
          variant="primary"
          onPress={handleSubmit}
          loading={loading}
          disabled={!title.trim()}
          style={styles.actionBtn}
        />
      </View>
    </View>
  );
}

interface CategoryButtonProps {
  label: string;
  category: CardCategory;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}

function CategoryButton({ label, category, selected, onPress, disabled }: CategoryButtonProps) {
  const isService = category === 'service';
  const color = isService ? Colors.service : Colors.intimacy;
  const borderColor = isService ? Colors.serviceBorder : Colors.intimacyBorder;
  const dimColor = isService ? Colors.serviceDim : Colors.intimacyDim;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.75}
      style={[
        styles.categoryBtn,
        selected && { backgroundColor: dimColor, borderColor },
        !selected && !disabled && { borderColor: Colors.divider },
        disabled && styles.categoryBtnDisabled,
      ]}
    >
      <View style={[styles.categoryDot, { backgroundColor: disabled ? Colors.textDisabled : color }]} />
      <Text
        variant="label"
        color={disabled ? Colors.textDisabled : selected ? color : Colors.textSecondary}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.xl,
  },
  section: {
    gap: Spacing.sm,
  },
  sectionLabel: {},
  categoryRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  categoryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.divider,
    backgroundColor: Colors.surface,
  },
  categoryBtnDisabled: {
    opacity: 0.4,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  ratioNote: {
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  actionBtn: {},
});
