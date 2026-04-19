import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Card from '../components/Card';
import Avatar from '../components/Avatar';
import GradientHeader from '../components/GradientHeader';
import { SocialAPI } from '../services/api';
import { useLocationCtx } from '../context/LocationContext';
import { timeAgo } from '../utils/format';
import { colors, radius, shadow, spacing } from '../theme/theme';
import type { RootStackParamList } from '../navigation/types';

interface SocialPostDoc {
  _id: string;
  content: string;
  photos: string[];
  likes: string[];
  comments: Array<unknown>;
  createdAt: string;
  userId: { _id: string; name: string; profilePhoto?: string; city?: string };
}

export default function SocialFeedScreen(): JSX.Element {
  const { coords, radius: rad } = useLocationCtx();
  const [posts, setPosts] = useState<SocialPostDoc[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const load = useCallback(async (): Promise<void> => {
    try {
      const { posts: p } = await SocialAPI.feed({
        lng: coords?.lng,
        lat: coords?.lat,
        radius: rad,
      });
      setPosts(p);
    } catch {
      // ignore
    }
  }, [coords?.lng, coords?.lat, rad]);

  useFocusEffect(useCallback(() => {
    void load();
  }, [load]));

  useEffect(() => {
    void load();
  }, [load]);

  const onRefresh = async (): Promise<void> => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const like = async (id: string): Promise<void> => {
    try {
      const { post } = await SocialAPI.like(id);
      setPosts((prev) => prev.map((p) => (p._id === post._id ? post : p)));
    } catch {
      // ignore
    }
  };

  return (
    <View style={styles.container}>
      <GradientHeader
        icon="heart"
        title="Social Feed"
        subtitle="What's happening in your area"
      />

      <FlatList
        data={posts}
        keyExtractor={(i) => i._id}
        contentContainerStyle={{ paddingTop: spacing.sm, paddingBottom: 120 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="sparkles-outline" size={28} color={colors.accent} />
            </View>
            <Text style={styles.emptyTitle}>No posts yet</Text>
            <Text style={styles.emptyDesc}>Be the first to share an update with your neighbourhood.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable onPress={() => navigation.navigate('SocialPostDetail', { id: item._id })}>
            <Card>
              <View style={styles.row}>
                <Avatar uri={item.userId.profilePhoto} name={item.userId.name} size={44} />
                <View style={{ marginLeft: spacing.md, flex: 1 }}>
                  <Text style={styles.name}>{item.userId.name}</Text>
                  <View style={styles.metaRow}>
                    {item.userId.city ? (
                      <>
                        <Ionicons name="location-outline" size={11} color={colors.textSubtle} />
                        <Text style={styles.meta}>{item.userId.city}</Text>
                        <Text style={styles.metaDot}>·</Text>
                      </>
                    ) : null}
                    <Text style={styles.meta}>{timeAgo(item.createdAt)}</Text>
                  </View>
                </View>
                <Pressable hitSlop={8}>
                  <Ionicons name="ellipsis-horizontal" size={18} color={colors.textSubtle} />
                </Pressable>
              </View>
              <Text style={styles.content}>{item.content}</Text>
              {item.photos.length > 0 && (
                <Image source={{ uri: item.photos[0] }} style={styles.photo} />
              )}
              <View style={styles.actions}>
                <Pressable style={styles.action} onPress={() => like(item._id)}>
                  <Ionicons name="heart-outline" size={18} color={colors.accent} />
                  <Text style={styles.actionText}>{item.likes.length}</Text>
                </Pressable>
                <View style={styles.action}>
                  <Ionicons name="chatbubble-outline" size={17} color={colors.primary} />
                  <Text style={styles.actionText}>{item.comments.length}</Text>
                </View>
                <View style={{ flex: 1 }} />
                <View style={styles.action}>
                  <Ionicons name="share-social-outline" size={17} color={colors.textMuted} />
                </View>
              </View>
            </Card>
          </Pressable>
        )}
      />
      <Pressable
        style={[styles.fab, shadow.xl]}
        onPress={() => navigation.navigate('CreateSocialPost')}
      >
        <LinearGradient
          colors={[colors.gradientStart, colors.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <Ionicons name="create-outline" size={24} color="#fff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  row: { flexDirection: 'row', alignItems: 'center' },
  name: { fontWeight: '800', fontSize: 14, color: colors.text },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  meta: { color: colors.textSubtle, fontSize: 12 },
  metaDot: { color: colors.textSubtle, marginHorizontal: 2 },
  content: {
    marginTop: spacing.md,
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  photo: {
    width: '100%',
    height: 220,
    borderRadius: radius.md,
    marginTop: spacing.md,
    backgroundColor: colors.surfaceMuted,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
    gap: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    paddingTop: spacing.md,
  },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionText: { color: colors.textMuted, fontWeight: '700', fontSize: 13 },
  empty: {
    alignItems: 'center',
    paddingVertical: spacing.huge,
    paddingHorizontal: spacing.xxl,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 20,
    backgroundColor: '#FCE7F3',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  emptyDesc: {
    color: colors.textMuted,
    textAlign: 'center',
    fontSize: 13,
    marginTop: 6,
    lineHeight: 18,
  },
  fab: {
    position: 'absolute',
    right: 22,
    bottom: 92,
    width: 58,
    height: 58,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
