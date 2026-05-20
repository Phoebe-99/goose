import React from 'react';
import { Text as RNText, TextStyle, StyleSheet } from 'react-native';
import { Colors, Typography } from '../../constants/theme';

type Variant =
  | 'display'
  | 'heading1'
  | 'heading2'
  | 'heading3'
  | 'body'
  | 'bodySmall'
  | 'label'
  | 'caption'
  | 'overline';

interface TextProps {
  variant?: Variant;
  color?: string;
  align?: TextStyle['textAlign'];
  children: React.ReactNode;
  style?: TextStyle;
  numberOfLines?: number;
}

const variantStyles: Record<Variant, TextStyle> = {
  display: {
    fontSize: Typography.sizes['4xl'],
    fontWeight: Typography.weights.bold,
    letterSpacing: Typography.letterSpacing.tight,
    color: Colors.textPrimary,
    lineHeight: Typography.sizes['4xl'] * 1.1,
  },
  heading1: {
    fontSize: Typography.sizes['3xl'],
    fontWeight: Typography.weights.bold,
    letterSpacing: Typography.letterSpacing.tight,
    color: Colors.textPrimary,
    lineHeight: Typography.sizes['3xl'] * 1.2,
  },
  heading2: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.semibold,
    letterSpacing: Typography.letterSpacing.tight,
    color: Colors.textPrimary,
    lineHeight: Typography.sizes['2xl'] * 1.2,
  },
  heading3: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.semibold,
    letterSpacing: 0,
    color: Colors.textPrimary,
    lineHeight: Typography.sizes.xl * 1.3,
  },
  body: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.regular,
    color: Colors.textPrimary,
    lineHeight: Typography.sizes.md * 1.5,
  },
  bodySmall: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.regular,
    color: Colors.textSecondary,
    lineHeight: Typography.sizes.sm * 1.5,
  },
  label: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    letterSpacing: Typography.letterSpacing.wide,
    color: Colors.textPrimary,
    lineHeight: Typography.sizes.sm * 1.4,
  },
  caption: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.regular,
    color: Colors.textMuted,
    lineHeight: Typography.sizes.xs * 1.5,
  },
  overline: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.semibold,
    letterSpacing: Typography.letterSpacing.widest,
    textTransform: 'uppercase',
    color: Colors.textMuted,
    lineHeight: Typography.sizes.xs * 1.5,
  },
};

export function Text({ variant = 'body', color, align, children, style, numberOfLines }: TextProps) {
  return (
    <RNText
      numberOfLines={numberOfLines}
      style={[variantStyles[variant], color ? { color } : null, align ? { textAlign: align } : null, style]}
    >
      {children}
    </RNText>
  );
}
