import React from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

interface Props {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
  style?: ViewStyle;
}

export default function Button({
  title,
  onPress,
  disabled,
  variant = 'primary',
  style,
}: Props): JSX.Element {
  const bg =
    variant === 'primary' ? '#2563eb' : variant === 'danger' ? '#dc2626' : '#e5e7eb';
  const color = variant === 'secondary' ? '#111827' : '#fff';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.btn,
        { backgroundColor: bg, opacity: disabled ? 0.5 : 1 },
        style,
      ]}
    >
      <Text style={[styles.label, { color }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  label: { fontWeight: '600', fontSize: 15 },
});
