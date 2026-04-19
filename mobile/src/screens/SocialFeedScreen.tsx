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
import Card from '../components/Card';
import { SocialAPI } from '../services/api';
import { useLocationCtx } from '../context/LocationContext';
import { timeAgo } from '../utils/format';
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
  const { coords, radius } = useLocationCtx();
  const [posts, setPosts] = useState<SocialPostDoc[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const load = useCallback(async (): Promise<void> => {
    try {
      const { posts: p } = await SocialAPI.feed({
        lng: coords?.lng,
        lat: coords?.lat,
        radius,
      });
      setPosts(p);
    } catch {
      // ignore
    }
  }, [coords?.lng, coords?.lat, radius]);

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
    <View style={{ flex: 1, backgroundColor: '#f5f6f8' }}>
      <FlatList
        data={posts}
        keyExtractor={(i) => i._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={<Text style={styles.empty}>No posts yet.</Text>}
        renderItem={({ item }) => (
          <Pressable onPress={() => navigation.navigate('SocialPostDetail', { id: item._id })}>
            <Card>
              <View style={styles.row}>
                {item.userId.profilePhoto ? (
                  <Image source={{ uri: item.userId.profilePhoto }} style={styles.avatar} />
                ) : (
                  <View style={styles.avatar} />
                )}
                <View style={{ marginLeft: 10 }}>
                  <Text style={{ fontWeight: '700' }}>{item.userId.name}</Text>
                  <Text style={styles.meta}>
                    {item.userId.city ?? ''} · {timeAgo(item.createdAt)}
                  </Text>
                </View>
              </View>
              <Text style={{ marginTop: 8 }}>{item.content}</Text>
              {item.photos.length > 0 && (
                <Image source={{ uri: item.photos[0] }} style={styles.photo} />
              )}
              <View style={styles.actions}>
                <Pressable onPress={() => like(item._id)}>
                  <Text>❤ {item.likes.length}</Text>
                </Pressable>
                <Text>💬 {item.comments.length}</Text>
              </View>
            </Card>
          </Pressable>
        )}
      />
      <Pressable style={styles.fab} onPress={() => navigation.navigate('CreateSocialPost')}>
        <Text style={styles.fabText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#cbd5e1' },
  meta: { color: '#6b7280', fontSize: 12 },
  photo: { width: '100%', height: 200, borderRadius: 8, marginTop: 8, backgroundColor: '#eee' },
  actions: { flexDirection: 'row', gap: 20, marginTop: 10 },
  empty: { textAlign: 'center', color: '#666', marginTop: 40 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    backgroundColor: '#2563eb',
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  fabText: { color: '#fff', fontSize: 30, fontWeight: '700' },
});
