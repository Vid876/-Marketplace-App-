import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useLocationCtx } from '../context/LocationContext';
import { CategoryAPI, RequirementAPI } from '../services/api';
import Card from '../components/Card';
import { timeAgo, formatDistance, distanceMeters } from '../utils/format';
import type { RootStackParamList } from '../navigation/types';

interface CategoryDoc {
  _id: string;
  name: string;
  icon?: string;
}

interface RequirementDoc {
  _id: string;
  title: string;
  description: string;
  photos: string[];
  createdAt: string;
  category?: { _id: string; name: string; icon?: string };
  userId?: { name: string; profilePhoto?: string };
  location: { coordinates: [number, number] };
}

const RADIUS_OPTIONS = [
  { label: '5 km', value: 5000 },
  { label: '10 km', value: 10000 },
  { label: '25 km', value: 25000 },
];

export default function HomeScreen(): JSX.Element {
  const { coords, city, radius, setRadius } = useLocationCtx();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [categories, setCategories] = useState<CategoryDoc[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [posts, setPosts] = useState<RequirementDoc[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (): Promise<void> => {
    try {
      const { posts: p } = await RequirementAPI.list({
        lng: coords?.lng,
        lat: coords?.lat,
        radius,
        category: selectedCategory ?? undefined,
        sort: 'distance',
      });
      setPosts(p);
    } catch {
      // ignore load failure
    }
  }, [coords?.lng, coords?.lat, radius, selectedCategory]);

  useEffect(() => {
    CategoryAPI.list().then((r) => setCategories(r.categories)).catch(() => undefined);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const onRefresh = async (): Promise<void> => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.cityLine}>
          Near: <Text style={{ fontWeight: '700' }}>{city ?? 'unknown'}</Text>
        </Text>
        <View style={styles.radiusRow}>
          {RADIUS_OPTIONS.map((r) => (
            <Pressable
              key={r.value}
              style={[styles.radiusChip, radius === r.value && styles.radiusChipActive]}
              onPress={() => setRadius(r.value)}
            >
              <Text style={radius === r.value ? styles.radiusChipTextActive : styles.radiusChipText}>
                {r.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow}>
        <Pressable
          style={[styles.cat, !selectedCategory && styles.catActive]}
          onPress={() => setSelectedCategory(null)}
        >
          <Text style={!selectedCategory ? styles.catTextActive : styles.catText}>All</Text>
        </Pressable>
        {categories.map((c) => (
          <Pressable
            key={c._id}
            style={[styles.cat, selectedCategory === c._id && styles.catActive]}
            onPress={() => setSelectedCategory(c._id)}
          >
            <Text style={selectedCategory === c._id ? styles.catTextActive : styles.catText}>
              {c.name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <FlatList
        data={posts}
        keyExtractor={(i) => i._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <Text style={styles.empty}>No requirements nearby. Pull to refresh.</Text>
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
            <Pressable
              onPress={() => navigation.navigate('RequirementDetail', { id: item._id })}
            >
              <Card>
                <View style={styles.cardRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.cardMeta}>
                      {item.category?.name ?? ''} · {dist != null ? formatDistance(dist) : ''} ·{' '}
                      {timeAgo(item.createdAt)}
                    </Text>
                    <Text numberOfLines={2} style={styles.cardDesc}>
                      {item.description}
                    </Text>
                  </View>
                  {item.photos?.[0] ? (
                    <Image source={{ uri: item.photos[0] }} style={styles.thumb} />
                  ) : null}
                </View>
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
  header: { padding: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  cityLine: { fontSize: 14, marginBottom: 8 },
  radiusRow: { flexDirection: 'row', gap: 8 },
  radiusChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#eef2ff',
    marginRight: 8,
  },
  radiusChipActive: { backgroundColor: '#2563eb' },
  radiusChipText: { color: '#2563eb', fontWeight: '600' },
  radiusChipTextActive: { color: '#fff', fontWeight: '700' },
  catRow: { maxHeight: 48, backgroundColor: '#fff', paddingHorizontal: 8 },
  cat: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#f3f4f6',
    marginRight: 8,
    marginVertical: 8,
  },
  catActive: { backgroundColor: '#111827' },
  catText: { color: '#111827' },
  catTextActive: { color: '#fff' },
  cardRow: { flexDirection: 'row', gap: 12 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  cardMeta: { color: '#6b7280', marginTop: 2, fontSize: 12 },
  cardDesc: { marginTop: 6, color: '#374151' },
  thumb: { width: 64, height: 64, borderRadius: 8, backgroundColor: '#e5e7eb' },
  empty: { textAlign: 'center', color: '#666', marginTop: 40 },
});
