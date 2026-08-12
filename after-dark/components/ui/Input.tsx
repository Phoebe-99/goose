import React, { useState } from 'react';
import { View, TextInput, StyleSheet, ViewStyle, TextStyle, Platform } from 'react-native';
import { Text } from './Text';
import { Colors, BorderRadius, Spacing, Typography } from '../../constants/theme';

interface InputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: TextInput['props']['keyboardType'];
  autoCapitalize?: TextInput['props']['autoCapitalize'];
  autoComplete?: TextInput['props']['autoComplete'];
  multiline?: boolean;
  numberOfLines?: number;
  maxLength?: number;
  error?: string;
  hint?: string;
  editable?: boolean;
  style?: ViewStyle;
  inputStyle?: TextStyle;
  returnKeyType?: TextInput['props']['returnKeyType'];
  onSubmitEditing?: () => void;
  autoFocus?: boolean;
}

export function Input({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType,
  autoCapitalize = 'none',
  autoComplete,
  multiline,
  numberOfLines,
  maxLength,
  error,
  hint,
  editable = true,
  style,
  inputStyle,
  returnKeyType,
  onSubmitEditing,
  autoFocus,
}: InputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.wrapper, style]}>
      {label && (
        <Text variant="overline" style={styles.label}>
          {label}
        </Text>
      )}

      <View
        style={[
          styles.container,
          focused && styles.containerFocused,
          error ? styles.containerError : null,
          !editable && styles.containerDisabled,
        ]}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={Colors.textMuted}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          multiline={multiline}
          numberOfLines={numberOfLines}
          maxLength={maxLength}
          editable={editable}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          autoFocus={autoFocus}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, multiline && styles.inputMultiline, inputStyle]}
          selectionColor={Colors.gold}
          // cursorColor is Android-only; iOS uses selectionColor for the cursor
          {...(Platform.OS === 'android' ? { cursorColor: Colors.gold } : {})}
        />
      </View>

      {error && (
        <Text variant="caption" color={Colors.error} style={styles.message}>
          {error}
        </Text>
      )}
      {hint && !error && (
        <Text variant="caption" style={styles.message}>
          {hint}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.xs,
  },
  label: {
    marginBottom: 2,
  },
  container: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.divider,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  containerFocused: {
    borderColor: Colors.goldMuted,
  },
  containerError: {
    borderColor: Colors.error,
  },
  containerDisabled: {
    opacity: 0.5,
  },
  input: {
    color: Colors.textPrimary,
    fontSize: Typography.sizes.md,
    fontWeight: '400',
    padding: 0,
    margin: 0,
  },
  inputMultiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  message: {
    marginTop: 2,
  },
});
