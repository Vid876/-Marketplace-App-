import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import Card from '../components/Card';
import Chip from '../components/Chip';
import Input from '../components/Input';
import GradientHeader from '../components/GradientHeader';
import { useLocationCtx } from '../context/LocationContext';
import { CategoryAPI, RequirementAPI } from '../services/api';
import { timeAgo, formatDistance, distanceMeters } from '../utils/format';
import { colors, spacing } from '../theme/theme';
import type { RootStackParamList } from '../navigation/types';

interface CategoryDoc {
  _id: string;
  name: string;
}

interface RequirementDoc {
  _id: string;
  title: string;
  description: string;
  createdAt: string;
  category?: { name: string };
  location: { coordinates: [number, number] };
}

export default function SearchScreen(): JSX.Element {
  const { coords, radius } = useLocationCtx();
  const [q, setQ] = useState('');
  const [categories, setCategories] = useState<CategoryDoc[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [results, setResults] = useState<RequirementDoc[]>([]);
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  useEffect(() => {
    CategoryAPI.list().then((r) => setCategories(r.categories)).catch(() => undefined);
  }, []);

  const run = useCallback(async (): Promise<void> => {
    const { posts } = await RequirementAPI.list({
      q: q || undefined,
      category: selectedCategory ?? undefined,
      lng: coords?.lng,
      lat: coords?.lat,
      radius,
      sort: q ? 'relevance' : 'distance',
    });
    setResults(posts);
  }, [q, selectedCategory, coords?.lng, coords?.lat, radius]);

  useEffect(() => {
    const t = setTimeout(() => {
      void run();
    }, 250);
    return () => clearTimeout(t);
  }, [run]);

  return (
    <View style={styles.container}>
      <GradientHeader icon="search" title="Search" subtitle="Find exactly what you need">
        <Input
          icon="search"
          placeholder="Search for plumbers, tiffin, tutors…"
          value={q}
          onChangeText={setQ}
          containerStyle={{ marginBottom: 0 }}
        />
      </GradientHeader>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        <Chip
          label="All"
          icon="grid-outline"
          active={!selectedCategory}
          onPress={() => setSelectedCategory(null)}
        />
        {categories.slice(0, 10).map((c) => (
          <Chip
            key={c._id}
            label={c.name}
            icon="pricetag-outline"
            active={selectedCategory === c._id}
            onPress={() =>
              setSelectedCategory(selectedCategory === c._id ? null : c._id)
            }
          />
        ))}
      </ScrollView>

      <FlatList
        data={results}
        keyExtractor={(i) => i._id}
        contentContainerStyle={{ paddingBottom: 120 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="search-outline" size={28} color={colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>No matches</Text>
            <Text style={styles.emptyDesc}>Try different keywords or categories.</Text>
          </View>
        }
        renderItem={({ item }) => {
          const dist =
            coords && item.location?.coordinates
              ? distanceMeters(coords, {
                  lng: item.location.coordinates[0],
                  lat: item.location.coordinates[1],
                })
              : null;
          return (
            <Pressable onPress={() => navigation.navigate('RequirementDetail', { id: item._id })}>
              <Card>
                <View style={styles.rowTop}>
                  <View style={styles.catPill}>
                    <Ionicons name="pricetag-outline" size={11} color={colors.primary} />
                    <Text style={styles.catPillText}>{item.category?.name ?? 'General'}</Text>
                  </View>
                  {dist != null ? (
                    <Text style={styles.dist}>{formatDistance(dist)} away</Text>
                  ) : null}
                </View>
                <Text style={styles.title}>{item.title}</Text>
                <Text numberOfLines={2} style={styles.desc}>
                  {item.description}
                </Text>
                <Text style={styles.time}>{timeAgo(item.createdAt)}</Text>
              </Card>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  chipRow: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  catPillText: { color: colors.primary, fontSize: 11, fontWeight: '700' },
  dist: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  title: { fontSize: 16, fontWeight: '800', color: colors.text, letterSpacing: -0.2 },
  desc: { color: colors.textMuted, marginTop: 4, fontSize: 13, lineHeight: 18 },
  time: { color: colors.textSubtle, fontSize: 12, marginTop: 6 },
  empty: { alignItems: 'center', paddingVertical: spacing.huge, paddingHorizontal: spacing.xxl },
  emptyIcon: {
    width: 56, height: 56, borderRadius: 20,
    backgroundColor: '#EEF2FF',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  emptyDesc: { color: colors.textMuted, marginTop: 6, fontSize: 13 },
});
