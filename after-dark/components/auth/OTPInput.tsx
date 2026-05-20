import React, { useRef, useState, useEffect } from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, BorderRadius, Spacing, Typography } from '../../constants/theme';

const OTP_LENGTH = 6;

interface OTPInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
}

export function OTPInput({ value, onChange, disabled, autoFocus }: OTPInputProps) {
  const inputRef = useRef<TextInput>(null);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (autoFocus) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [autoFocus]);

  const digits = value.split('').slice(0, OTP_LENGTH);
  while (digits.length < OTP_LENGTH) digits.push('');

  const activeCellIndex = Math.min(value.length, OTP_LENGTH - 1);

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={() => inputRef.current?.focus()}
      style={styles.container}
    >
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={(text) => onChange(text.replace(/[^0-9]/g, '').slice(0, OTP_LENGTH))}
        keyboardType="number-pad"
        maxLength={OTP_LENGTH}
        editable={!disabled}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={styles.hiddenInput}
        caretHidden
      />

      <View style={styles.cells}>
        {digits.map((digit, index) => {
          const isActive = isFocused && index === activeCellIndex;
          const isFilled = digit.length > 0;

          return (
            <View
              key={index}
              style={[
                styles.cell,
                isFilled && styles.cellFilled,
                isActive && styles.cellActive,
              ]}
            >
              {isFilled ? (
                <TextInput
                  value={digit}
                  editable={false}
                  style={styles.cellText}
                  pointerEvents="none"
                />
              ) : isActive ? (
                <View style={styles.cursor} />
              ) : null}
            </View>
          );
        })}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {},
  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
  cells: {
    flexDirection: 'row',
    gap: Spacing.sm,
    justifyContent: 'center',
  },
  cell: {
    width: 48,
    height: 60,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.divider,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellFilled: {
    borderColor: Colors.goldMuted,
    backgroundColor: Colors.goldSubtle,
  },
  cellActive: {
    borderColor: Colors.gold,
  },
  cellText: {
    color: Colors.textPrimary,
    fontSize: Typography.sizes.xl,
    fontWeight: '600',
    padding: 0,
    margin: 0,
    textAlign: 'center',
  },
  cursor: {
    width: 2,
    height: 24,
    backgroundColor: Colors.gold,
    borderRadius: 1,
  },
});
