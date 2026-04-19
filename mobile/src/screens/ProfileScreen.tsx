import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import Button from '../components/Button';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { UserAPI } from '../services/api';
import { timeAgo } from '../utils/format';
import type { RootStackParamList } from '../navigation/types';

interface ReqPost {
  _id: string;
  title: string;
  description: string;
  createdAt: string;
  category?: { name: string };
}
interface SocPost {
  _id: string;
  content: string;
  createdAt: string;
}

export default function ProfileScreen(): JSX.Element {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState<'reqs' | 'social'>('reqs');
  const [reqs, setReqs] = useState<ReqPost[]>([]);
  const [social, setSocial] = useState<SocPost[]>([]);
  const [followers, setFollowers] = useState<number>(0);
  const [following, setFollowing] = useState<number>(0);
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const load = useCallback(async (): Promise<void> => {
    if (!user) return;
    const [r, s, fe, fo] = await Promise.all([
      UserAPI.posts(user.id),
      UserAPI.socialPosts(user.id),
      UserAPI.followers(user.id),
      UserAPI.following(user.id),
    ]);
    setReqs(r.posts);
    setSocial(s.posts);
    setFollowers((fe.followers ?? []).length);
    setFollowing((fo.following ?? []).length);
  }, [user]);

  useFocusEffect(useCallback(() => {
    void load();
  }, [load]));

  useEffect(() => {
    void load();
  }, [load]);

  if (!user) return <View />;

  return (
    <FlatList
      data={tab === 'reqs' ? reqs : []}
      keyExtractor={(i) => i._id}
      ListHeaderComponent={
        <View>
          <View style={styles.header}>
            {user.profilePhoto ? (
              <Image source={{ uri: user.profilePhoto }} style={styles.avatar} />
            ) : (
              <View style={styles.avatar} />
            )}
            <Text style={styles.name}>{user.name}</Text>
            {user.city ? <Text style={styles.meta}>{user.city}</Text> : null}
            <View style={styles.stats}>
              <View style={styles.stat}>
                <Text style={styles.statNum}>{reqs.length + social.length}</Text>
                <Text style={styles.statLabel}>Posts</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statNum}>{followers}</Text>
                <Text style={styles.statLabel}>Followers</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statNum}>{following}</Text>
                <Text style={styles.statLabel}>Following</Text>
              </View>
            </View>
            <View style={styles.btnRow}>
              <Button title="Edit Profile" variant="secondary" onPress={() => navigation.navigate('EditProfile')} />
              <Button title="Chats" variant="secondary" onPress={() => navigation.navigate('ChatList')} />
              <Button title="Log out" variant="danger" onPress={logout} />
            </View>
          </View>
          <View style={styles.tabs}>
            <Pressable
              style={[styles.tab, tab === 'reqs' && styles.tabActive]}
              onPress={() => setTab('reqs')}
            >
              <Text style={tab === 'reqs' ? styles.tabTextActive : styles.tabText}>My Requirements</Text>
            </Pressable>
            <Pressable
              style={[styles.tab, tab === 'social' && styles.tabActive]}
              onPress={() => setTab('social')}
            >
              <Text style={tab === 'social' ? styles.tabTextActive : styles.tabText}>My Social</Text>
            </Pressable>
          </View>
          {tab === 'social' &&
            social.map((s) => (
              <Card key={s._id}>
                <Text style={{ color: '#6b7280', fontSize: 12 }}>{timeAgo(s.createdAt)}</Text>
                <Text style={{ marginTop: 4 }}>{s.content}</Text>
              </Card>
            ))}
        </View>
      }
      renderItem={({ item }) => (
        <Pressable onPress={() => navigation.navigate('RequirementDetail', { id: item._id })}>
          <Card>
            <Text style={{ fontWeight: '700' }}>{item.title}</Text>
            <Text style={styles.meta}>
              {item.category?.name ?? ''} · {timeAgo(item.createdAt)}
            </Text>
            <Text numberOfLines={2} style={{ color: '#374151', marginTop: 4 }}>
              {item.description}
            </Text>
          </Card>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  avatar: { width: 84, height: 84, borderRadius: 42, backgroundColor: '#cbd5e1', marginBottom: 10 },
  name: { fontSize: 20, fontWeight: '700' },
  meta: { color: '#6b7280' },
  stats: { flexDirection: 'row', marginTop: 12, gap: 28 },
  stat: { alignItems: 'center' },
  statNum: { fontWeight: '700', fontSize: 18 },
  statLabel: { color: '#6b7280', fontSize: 12 },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 16, flexWrap: 'wrap', justifyContent: 'center' },
  tabs: { flexDirection: 'row', backgroundColor: '#fff' },
  tab: { flex: 1, padding: 12, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: '#2563eb' },
  tabText: { color: '#6b7280' },
  tabTextActive: { color: '#2563eb', fontWeight: '700' },
});
