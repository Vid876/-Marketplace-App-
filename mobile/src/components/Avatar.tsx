import React from 'react';
import { Image, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/theme';

interface Props {
  uri?: string | null;
  name?: string;
  size?: number;
  style?: ViewStyle;
}

function initials(name?: string): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function colorFor(name?: string): readonly [string, string] {
  const palettes: Array<readonly [string, string]> = [
    ['#6366F1', '#8B5CF6'],
    ['#EC4899', '#F97316'],
    ['#10B981', '#06B6D4'],
    ['#F59E0B', '#EF4444'],
    ['#0EA5E9', '#6366F1'],
    ['#8B5CF6', '#EC4899'],
  ];
  let h = 0;
  for (const ch of name ?? '?') h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return palettes[h % palettes.length];
}

export default function Avatar({ uri, name, size = 44, style }: Props): JSX.Element {
  const s: ViewStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  };
  if (uri) {
    return (
      <View style={[s, style]}>
        <Image source={{ uri }} style={{ width: size, height: size }} />
      </View>
    );
  }
  const [c1, c2] = colorFor(name);
  return (
    <View style={[s, style]}>
      <LinearGradient
        colors={[c1, c2]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Text
        style={{
          color: colors.textOnPrimary,
          fontWeight: '800',
          fontSize: Math.max(12, size * 0.4),
        }}
      >
        {initials(name)}
      </Text>
    </View>
  );
}
