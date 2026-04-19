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
import { Ionicons } from '@expo/vector-icons';
import { useLocationCtx } from '../context/LocationContext';
import { useAuth } from '../context/AuthContext';
import { CategoryAPI, RequirementAPI } from '../services/api';
import Card from '../components/Card';
import Chip from '../components/Chip';
import GradientHeader from '../components/GradientHeader';
import Avatar from '../components/Avatar';
import { colors, radius, shadow, spacing } from '../theme/theme';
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

export default function HomeScreen(): JSX.Element {
  const { coords, city, radius: rad, setRadius } = useLocationCtx();
  const { user } = useAuth();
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
        radius: rad,
        category: selectedCategory ?? undefined,
        sort: 'distance',
      });
      setPosts(p);
    } catch {
      // ignore load failure
    }
  }, [coords?.lng, coords?.lat, rad, selectedCategory]);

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
      <GradientHeader
        icon="location"
        title={`Hi ${user?.name?.split(' ')[0] ?? 'there'} 👋`}
        subtitle={`Near: ${city ?? 'your area'}`}
        right={
          <Pressable
            style={styles.bell}
            onPress={() => navigation.navigate('ChatList')}
          >
            <Ionicons name="chatbubbles-outline" size={20} color="#fff" />
          </Pressable>
        }
      >
        <View style={styles.radiusRow}>
          {RADIUS_OPTIONS.map((r) => (
            <Pressable
              key={r.value}
              style={[styles.radiusChip, rad === r.value && styles.radiusChipActive]}
              onPress={() => setRadius(r.value)}
            >
              <Ionicons
                name="compass-outline"
                size={14}
                color={rad === r.value ? colors.primary : '#fff'}
                style={{ marginRight: 4 }}
              />
              <Text
                style={[
                  styles.radiusChipText,
                  rad === r.value && styles.radiusChipTextActive,
                ]}
              >
                {r.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </GradientHeader>

      <FlatList
        data={posts}
        keyExtractor={(i) => i._id}
        contentContainerStyle={{ paddingBottom: 120 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        ListHeaderComponent={
          <View>
            <Text style={styles.sectionTitle}>Browse categories</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.catRow}
            >
              <Chip
                label="All"
                icon="grid-outline"
                active={!selectedCategory}
                onPress={() => setSelectedCategory(null)}
              />
              {categories.map((c) => (
                <Chip
                  key={c._id}
                  label={c.name}
                  icon={CATEGORY_ICONS[c.name] ?? 'pricetag-outline'}
                  active={selectedCategory === c._id}
                  onPress={() => setSelectedCategory(c._id)}
                />
              ))}
            </ScrollView>
            <View style={styles.listHeadRow}>
              <Text style={styles.sectionTitle}>Nearby requirements</Text>
              <Text style={styles.countBadge}>{posts.length}</Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="map-outline" size={28} color={colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>No requirements nearby yet</Text>
            <Text style={styles.emptyDesc}>
              Pull down to refresh, or widen your radius to see more posts.
            </Text>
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
          const cat = item.category?.name;
          const catIcon = cat ? CATEGORY_ICONS[cat] ?? 'pricetag-outline' : 'pricetag-outline';
          return (
            <Pressable
              onPress={() => navigation.navigate('RequirementDetail', { id: item._id })}
            >
              <Card>
                <View style={styles.cardRow}>
                  <View style={{ flex: 1 }}>
                    <View style={styles.catRowInner}>
                      <View style={styles.catPill}>
                        <Ionicons name={catIcon} size={12} color={colors.primary} />
                        <Text style={styles.catPillText}>{cat ?? 'General'}</Text>
                      </View>
                      {dist != null ? (
                        <View style={styles.distPill}>
                          <Ionicons name="navigate-outline" size={11} color={colors.accent} />
                          <Text style={styles.distPillText}>{formatDistance(dist)}</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={styles.cardTitle} numberOfLines={2}>
                      {item.title}
                    </Text>
                    <Text numberOfLines={2} style={styles.cardDesc}>
                      {item.description}
                    </Text>
                    <View style={styles.cardFooter}>
                      <Avatar
                        uri={item.userId?.profilePhoto}
                        name={item.userId?.name}
                        size={24}
                      />
                      <Text style={styles.cardAuthor} numberOfLines={1}>
                        {item.userId?.name ?? 'Someone'}
                      </Text>
                      <Text style={styles.cardDot}>·</Text>
                      <Text style={styles.cardTime}>{timeAgo(item.createdAt)}</Text>
                    </View>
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
  container: { flex: 1, backgroundColor: colors.bg },
  bell: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radiusRow: { flexDirection: 'row', gap: spacing.sm },
  radiusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
    marginRight: 8,
  },
  radiusChipActive: { backgroundColor: '#fff' },
  radiusChipText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  radiusChipTextActive: { color: colors.primary },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
    marginTop: spacing.lg,
    marginLeft: spacing.lg,
    marginBottom: spacing.sm,
    letterSpacing: -0.2,
  },
  catRow: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xs,
  },
  listHeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: spacing.lg,
  },
  countBadge: {
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    paddingHorizontal: 10,
    paddingVertical: 3,
    backgroundColor: colors.surfaceMuted,
    color: colors.textMuted,
    borderRadius: 999,
    fontSize: 12,
    fontWeight: '700',
    overflow: 'hidden',
  },
  cardRow: { flexDirection: 'row', gap: spacing.md },
  catRowInner: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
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
  distPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FCE7F3',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  distPillText: { color: colors.accentDark, fontSize: 11, fontWeight: '700' },
  cardTitle: { fontSize: 16, fontWeight: '800', color: colors.text, letterSpacing: -0.2 },
  cardDesc: { marginTop: 4, color: colors.textMuted, fontSize: 13, lineHeight: 18 },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 6,
  },
  cardAuthor: { fontSize: 12, fontWeight: '700', color: colors.text, maxWidth: 120 },
  cardDot: { color: colors.textSubtle },
  cardTime: { color: colors.textSubtle, fontSize: 12 },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: spacing.huge,
    paddingHorizontal: spacing.xxl,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 20,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    ...shadow.sm,
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  emptyDesc: {
    color: colors.textMuted,
    textAlign: 'center',
    fontSize: 13,
    marginTop: 6,
    lineHeight: 18,
  },
});
