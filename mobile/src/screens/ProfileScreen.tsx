import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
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
import { useAuth } from '../context/AuthContext';
import { UserAPI } from '../services/api';
import { timeAgo } from '../utils/format';
import { colors, radius, shadow, spacing } from '../theme/theme';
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

  const Header = (
    <View>
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientMid, colors.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.coverGrad}
      >
        <View style={styles.topActions}>
          <Pressable
            style={styles.iconBtn}
            onPress={() => navigation.navigate('ChatList')}
          >
            <Ionicons name="chatbubbles-outline" size={18} color="#fff" />
          </Pressable>
          <Pressable style={styles.iconBtn} onPress={logout}>
            <Ionicons name="log-out-outline" size={18} color="#fff" />
          </Pressable>
        </View>
      </LinearGradient>

      <View style={styles.profileCard}>
        <View style={styles.avatarWrap}>
          <Avatar uri={user.profilePhoto} name={user.name} size={104} />
        </View>
        <Text style={styles.name}>{user.name}</Text>
        {user.city ? (
          <View style={styles.locRow}>
            <Ionicons name="location-outline" size={13} color={colors.textMuted} />
            <Text style={styles.loc}>{user.city}</Text>
          </View>
        ) : null}

        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{reqs.length + social.length}</Text>
            <Text style={styles.statLabel}>Posts</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statNum}>{followers}</Text>
            <Text style={styles.statLabel}>Followers</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statNum}>{following}</Text>
            <Text style={styles.statLabel}>Following</Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <Pressable
            style={[styles.primaryAction]}
            onPress={() => navigation.navigate('EditProfile')}
          >
            <LinearGradient
              colors={[colors.gradientStart, colors.gradientMid]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <Ionicons name="create-outline" size={15} color="#fff" />
            <Text style={styles.primaryActionText}>Edit Profile</Text>
          </Pressable>
          <Pressable
            style={styles.secondaryAction}
            onPress={() => navigation.navigate('ChatList')}
          >
            <Ionicons name="chatbubble-ellipses-outline" size={15} color={colors.primary} />
            <Text style={styles.secondaryActionText}>Messages</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.tabs}>
        <Pressable
          style={[styles.tab, tab === 'reqs' && styles.tabActive]}
          onPress={() => setTab('reqs')}
        >
          <Ionicons
            name="list-outline"
            size={15}
            color={tab === 'reqs' ? colors.primary : colors.textMuted}
          />
          <Text style={tab === 'reqs' ? styles.tabTextActive : styles.tabText}>
            Requirements
          </Text>
        </Pressable>
        <Pressable
          style={[styles.tab, tab === 'social' && styles.tabActive]}
          onPress={() => setTab('social')}
        >
          <Ionicons
            name="heart-outline"
            size={15}
            color={tab === 'social' ? colors.primary : colors.textMuted}
          />
          <Text style={tab === 'social' ? styles.tabTextActive : styles.tabText}>
            Social
          </Text>
        </Pressable>
      </View>

      {tab === 'social' &&
        social.map((s) => (
          <Card key={s._id}>
            <View style={styles.socialRow}>
              <View style={styles.socialIcon}>
                <Ionicons name="sparkles-outline" size={14} color={colors.accent} />
              </View>
              <Text style={styles.socialTime}>{timeAgo(s.createdAt)}</Text>
            </View>
            <Text style={styles.socialContent}>{s.content}</Text>
          </Card>
        ))}
    </View>
  );

  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingBottom: 120 }}
      data={tab === 'reqs' ? reqs : []}
      keyExtractor={(i) => i._id}
      ListHeaderComponent={Header}
      renderItem={({ item }) => (
        <Pressable onPress={() => navigation.navigate('RequirementDetail', { id: item._id })}>
          <Card>
            <View style={styles.reqRow}>
              <View style={styles.catPill}>
                <Ionicons name="pricetag-outline" size={11} color={colors.primary} />
                <Text style={styles.catPillText}>{item.category?.name ?? 'General'}</Text>
              </View>
              <Text style={styles.reqTime}>{timeAgo(item.createdAt)}</Text>
            </View>
            <Text style={styles.reqTitle} numberOfLines={2}>{item.title}</Text>
            <Text numberOfLines={2} style={styles.reqDesc}>
              {item.description}
            </Text>
          </Card>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  coverGrad: {
    height: 130,
    paddingTop: 40,
    paddingHorizontal: spacing.lg,
  },
  topActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCard: {
    marginHorizontal: spacing.md,
    marginTop: -60,
    borderRadius: 24,
    backgroundColor: '#fff',
    paddingTop: 64,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    ...shadow.lg,
  },
  avatarWrap: {
    position: 'absolute',
    top: -52,
    alignSelf: 'center',
    padding: 4,
    borderRadius: 60,
    backgroundColor: '#fff',
    ...shadow.md,
  },
  name: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.3,
  },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  loc: { color: colors.textMuted, fontSize: 13, fontWeight: '500' },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    alignSelf: 'stretch',
    justifyContent: 'space-around',
  },
  stat: { alignItems: 'center', flex: 1 },
  statDivider: { width: 1, height: 26, backgroundColor: colors.border },
  statNum: { fontWeight: '800', fontSize: 18, color: colors.text },
  statLabel: { color: colors.textMuted, fontSize: 11, marginTop: 2, fontWeight: '600' },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
    alignSelf: 'stretch',
  },
  primaryAction: {
    flex: 1,
    height: 44,
    borderRadius: radius.md,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  primaryActionText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  secondaryAction: {
    flex: 1,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  secondaryActionText: { color: colors.primary, fontWeight: '700', fontSize: 13 },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: spacing.md,
    marginTop: spacing.lg,
    backgroundColor: '#fff',
    borderRadius: radius.md,
    padding: 4,
    ...shadow.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: radius.sm,
  },
  tabActive: { backgroundColor: '#EEF2FF' },
  tabText: { color: colors.textMuted, fontWeight: '700', fontSize: 13 },
  tabTextActive: { color: colors.primary, fontWeight: '800', fontSize: 13 },
  reqRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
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
  reqTime: { color: colors.textSubtle, fontSize: 12 },
  reqTitle: { fontSize: 16, fontWeight: '800', color: colors.text, letterSpacing: -0.2 },
  reqDesc: { color: colors.textMuted, fontSize: 13, marginTop: 4, lineHeight: 18 },
  socialRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  socialIcon: {
    width: 24, height: 24, borderRadius: 8,
    backgroundColor: '#FCE7F3',
    alignItems: 'center', justifyContent: 'center',
  },
  socialTime: { color: colors.textSubtle, fontSize: 12 },
  socialContent: { color: colors.text, fontSize: 14, lineHeight: 20 },
});
