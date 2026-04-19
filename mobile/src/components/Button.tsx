import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadow, spacing } from '../theme/theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
type Size = 'sm' | 'md' | 'lg';

interface Props {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  fullWidth?: boolean;
  style?: ViewStyle;
}

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled,
  loading,
  icon,
  fullWidth = true,
  style,
}: Props): JSX.Element {
  const height = size === 'sm' ? 38 : size === 'lg' ? 54 : 46;
  const fontSize = size === 'sm' ? 13 : size === 'lg' ? 16 : 15;
  const paddingH = size === 'sm' ? spacing.md : spacing.lg;

  const contentColor =
    variant === 'secondary'
      ? colors.text
      : variant === 'ghost'
        ? colors.primary
        : variant === 'outline'
          ? colors.primary
          : '#FFFFFF';

  const content = (
    <View style={styles.content}>
      {loading ? (
        <ActivityIndicator color={contentColor} />
      ) : (
        <>
          {icon ? (
            <Ionicons
              name={icon}
              size={fontSize + 3}
              color={contentColor}
              style={{ marginRight: spacing.sm }}
            />
          ) : null}
          <Text style={[styles.text, { color: contentColor, fontSize }]}>{title}</Text>
        </>
      )}
    </View>
  );

  const base: ViewStyle = {
    height,
    paddingHorizontal: paddingH,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: fullWidth ? 'stretch' : 'flex-start',
    opacity: disabled ? 0.55 : 1,
  };

  if (variant === 'primary') {
    return (
      <Pressable onPress={onPress} disabled={disabled || loading} style={[base, shadow.md, style]}>
        <LinearGradient
          colors={[colors.gradientStart, colors.gradientMid]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={[StyleSheet.absoluteFill, { borderRadius: radius.lg, overflow: 'hidden' }]} />
        {content}
      </Pressable>
    );
  }

  if (variant === 'danger') {
    return (
      <Pressable onPress={onPress} disabled={disabled || loading} style={[base, shadow.sm, style]}>
        <LinearGradient
          colors={['#F97316', '#EF4444']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        {content}
      </Pressable>
    );
  }

  const bg =
    variant === 'secondary'
      ? colors.surfaceMuted
      : variant === 'outline'
        ? 'transparent'
        : 'transparent';
  const borderColor = variant === 'outline' ? colors.primary : colors.border;
  const borderWidth = variant === 'outline' || variant === 'secondary' ? 1 : 0;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        base,
        { backgroundColor: bg, borderColor, borderWidth },
        variant === 'secondary' ? shadow.sm : null,
        style,
      ]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
