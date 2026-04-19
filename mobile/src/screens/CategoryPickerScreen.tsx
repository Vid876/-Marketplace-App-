import React, { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { CategoryAPI } from '../services/api';
import type { RootStackParamList } from '../navigation/types';
import { colors, radius, shadow, spacing } from '../theme/theme';

interface CategoryDoc {
  _id: string;
  name: string;
  icon?: string;
  subcategories: Array<{ name: string; icon?: string }>;
}

const CATEGORY_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  Services: 'construct-outline',
  Education: 'school-outline',
  Food: 'fast-food-outline',
  Construction: 'hammer-outline',
  Electronics: 'phone-portrait-outline',
  Transport: 'car-outline',
  Health: 'medkit-outline',
  'Home & Garden': 'home-outline',
  Clothing: 'shirt-outline',
  Others: 'ellipsis-horizontal-circle-outline',
};

type Props = StackScreenProps<RootStackParamList, 'CategoryPicker'>;

export default function CategoryPickerScreen({ route, navigation }: Props): JSX.Element {
  const { onPick } = route.params;
  const [categories, setCategories] = useState<CategoryDoc[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    CategoryAPI.list().then((r) => setCategories(r.categories)).catch(() => undefined);
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={categories}
        keyExtractor={(i) => i._id}
        contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xxl }}
        renderItem={({ item }) => {
          const expanded = expandedId === item._id;
          const icon = CATEGORY_ICONS[item.name] ?? 'pricetag-outline';
          return (
            <View style={[styles.card, expanded ? shadow.md : shadow.sm]}>
              <Pressable
                style={styles.row}
                onPress={() => setExpandedId(expanded ? null : item._id)}
              >
                <View style={styles.iconBox}>
                  <Ionicons name={icon} size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.count}>
                    {item.subcategories.length} subcategories
                  </Text>
                </View>
                <Ionicons
                  name={expanded ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={colors.textSubtle}
                />
              </Pressable>

              {expanded ? (
                <View style={styles.subWrap}>
                  {item.subcategories.map((s) => (
                    <Pressable
                      key={s.name}
                      style={styles.subRow}
                      onPress={() => {
                        onPick(item._id, s.name);
                        navigation.goBack();
                      }}
                    >
                      <Ionicons
                        name="chevron-forward"
                        size={14}
                        color={colors.textSubtle}
                      />
                      <Text style={styles.sub}>{s.name}</Text>
                    </Pressable>
                  ))}
                  <Pressable
                    style={[styles.subRow, styles.mainOnly]}
                    onPress={() => {
                      onPick(item._id, undefined);
                      navigation.goBack();
                    }}
                  >
                    <Ionicons name="checkmark-circle" size={14} color={colors.primary} />
                    <Text style={styles.mainOnlyText}>Use main category only</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    marginBottom: spacing.sm,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontWeight: '800', fontSize: 15, color: colors.text },
  count: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  subWrap: {
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    paddingVertical: 4,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
  },
  sub: { color: colors.textMuted, fontSize: 14, fontWeight: '500' },
  mainOnly: {
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  mainOnlyText: { color: colors.primary, fontWeight: '700', fontSize: 13 },
});
