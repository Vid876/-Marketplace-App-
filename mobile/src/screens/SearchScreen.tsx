import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import Card from '../components/Card';
import { useLocationCtx } from '../context/LocationContext';
import { CategoryAPI, RequirementAPI } from '../services/api';
import { timeAgo, formatDistance, distanceMeters } from '../utils/format';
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
      <TextInput
        style={styles.search}
        placeholder="Search requirements..."
        value={q}
        onChangeText={setQ}
      />
      <View style={styles.chipRow}>
        <Pressable
          style={[styles.chip, !selectedCategory && styles.chipActive]}
          onPress={() => setSelectedCategory(null)}
        >
          <Text style={!selectedCategory ? styles.chipTextActive : styles.chipText}>All</Text>
        </Pressable>
        {categories.slice(0, 8).map((c) => (
          <Pressable
            key={c._id}
            style={[styles.chip, selectedCategory === c._id && styles.chipActive]}
            onPress={() =>
              setSelectedCategory(selectedCategory === c._id ? null : c._id)
            }
          >
            <Text style={selectedCategory === c._id ? styles.chipTextActive : styles.chipText}>
              {c.name}
            </Text>
          </Pressable>
        ))}
      </View>
      <FlatList
        data={results}
        keyExtractor={(i) => i._id}
        ListEmptyComponent={<Text style={styles.empty}>No results.</Text>}
        renderItem={({ item }) => {
          const dist =
            coords && item.location?.coordinates
              ? distanceMeters(coords, {
                  lng: item.location.coordinates[0],
                  lat: item.location.coordinates[1],
                })
              : null;
          return (
            <Pressable
              onPress={() => navigation.navigate('RequirementDetail', { id: item._id })}
            >
              <Card>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.meta}>
                  {item.category?.name ?? ''} · {dist != null ? formatDistance(dist) : ''} ·{' '}
                  {timeAgo(item.createdAt)}
                </Text>
                <Text numberOfLines={2} style={styles.desc}>
                  {item.description}
                </Text>
              </Card>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6f8' },
  search: {
    margin: 12,
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderColor: '#e5e7eb',
    borderWidth: 1,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12 },
  chip: {
    backgroundColor: '#fff',
    borderColor: '#e5e7eb',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 6,
    marginBottom: 6,
  },
  chipActive: { backgroundColor: '#111827', borderColor: '#111827' },
  chipText: { color: '#111827' },
  chipTextActive: { color: '#fff' },
  title: { fontSize: 16, fontWeight: '700' },
  meta: { color: '#6b7280', fontSize: 12, marginTop: 2 },
  desc: { color: '#374151', marginTop: 6 },
  empty: { textAlign: 'center', color: '#666', marginTop: 40 },
});
