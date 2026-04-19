import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radius, spacing } from '../theme/theme';

interface Props {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  size?: 'sm' | 'md';
}

export default function Chip({ label, active, onPress, icon, size = 'md' }: Props): JSX.Element {
  const paddingV = size === 'sm' ? 6 : 8;
  const paddingH = size === 'sm' ? 10 : 14;
  const fontSize = size === 'sm' ? 12 : 13;

  if (active) {
    return (
      <Pressable onPress={onPress} style={[styles.chip, { paddingVertical: paddingV, paddingHorizontal: paddingH }]}>
        <LinearGradient
          colors={[colors.gradientStart, colors.gradientMid]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, { borderRadius: radius.pill }]}
        />
        <View style={styles.inner}>
          {icon ? (
            <Ionicons name={icon} size={fontSize + 2} color="#fff" style={{ marginRight: 6 }} />
          ) : null}
          <Text style={[styles.label, { color: '#fff', fontSize }]}>{label}</Text>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        styles.chipInactive,
        { paddingVertical: paddingV, paddingHorizontal: paddingH },
      ]}
    >
      <View style={styles.inner}>
        {icon ? (
          <Ionicons name={icon} size={fontSize + 2} color={colors.textMuted} style={{ marginRight: 6 }} />
        ) : null}
        <Text style={[styles.label, { color: colors.textMuted, fontSize }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: radius.pill,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
    overflow: 'hidden',
  },
  chipInactive: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  inner: { flexDirection: 'row', alignItems: 'center' },
  label: { fontWeight: '600' },
});
