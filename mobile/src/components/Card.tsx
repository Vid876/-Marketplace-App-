import React from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';
import { colors, radius, shadow, spacing } from '../theme/theme';

type Variant = 'default' | 'flat' | 'outlined' | 'elevated';

interface Props extends ViewProps {
  children: React.ReactNode;
  variant?: Variant;
  padded?: boolean;
}

export default function Card({
  children,
  style,
  variant = 'default',
  padded = true,
  ...rest
}: Props): JSX.Element {
  const variantStyle =
    variant === 'elevated'
      ? [styles.card, shadow.lg]
      : variant === 'outlined'
        ? [styles.card, styles.outlined]
        : variant === 'flat'
          ? [styles.card, styles.flat]
          : [styles.card, shadow.md];

  return (
    <View style={[variantStyle, padded ? styles.padded : null, style]} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginHorizontal: spacing.md,
    marginVertical: spacing.sm,
  },
  padded: {
    padding: spacing.lg,
  },
  outlined: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  flat: {
    backgroundColor: colors.surfaceMuted,
  },
});
