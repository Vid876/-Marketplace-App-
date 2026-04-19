import React, { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View, Alert } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import Button from '../components/Button';
import Card from '../components/Card';
import { ChatAPI, UserAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { RootStackParamList } from '../navigation/types';

interface ProfileUser {
  _id: string;
  name: string;
  profilePhoto?: string;
  bio?: string;
  city?: string;
  skills: string[];
}

type Props = StackScreenProps<RootStackParamList, 'UserProfile'>;

export default function UserProfileScreen({ route, navigation }: Props): JSX.Element {
  const { id } = route.params;
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    UserAPI.get(id).then((r) => setProfile(r.user));
    if (user) {
      UserAPI.following(user.id).then((r) => {
        setIsFollowing(
          (r.following ?? []).some((u: { _id: string }) => u._id === id),
        );
      });
    }
  }, [id, user]);

  if (!profile) return <View />;

  const toggleFollow = async (): Promise<void> => {
    try {
      if (isFollowing) await UserAPI.unfollow(id);
      else await UserAPI.follow(id);
      setIsFollowing(!isFollowing);
    } catch (err) {
      Alert.alert('Error', (err as Error).message);
    }
  };

  const message = async (): Promise<void> => {
    try {
      const { chat } = await ChatAPI.createOrGet(id);
      navigation.navigate('Chat', { chatId: chat._id, otherUserName: profile.name });
    } catch (err) {
      Alert.alert('Error', (err as Error).message);
    }
  };

  return (
    <ScrollView style={{ backgroundColor: '#f5f6f8' }}>
      <View style={styles.header}>
        {profile.profilePhoto ? (
          <Image source={{ uri: profile.profilePhoto }} style={styles.avatar} />
        ) : (
          <View style={styles.avatar} />
        )}
        <Text style={styles.name}>{profile.name}</Text>
        {profile.city ? <Text style={styles.meta}>{profile.city}</Text> : null}
        {profile.bio ? <Text style={styles.bio}>{profile.bio}</Text> : null}
        {user?.id !== profile._id && (
          <View style={styles.btnRow}>
            <Button title={isFollowing ? 'Unfollow' : 'Follow'} onPress={toggleFollow} />
            <Button title="Message" variant="secondary" onPress={message} />
          </View>
        )}
      </View>
      {profile.skills.length > 0 && (
        <Card>
          <Text style={{ fontWeight: '700', marginBottom: 6 }}>Skills</Text>
          <Text>{profile.skills.join(', ')}</Text>
        </Card>
      )}
    </ScrollView>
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
  bio: { color: '#374151', marginTop: 8, textAlign: 'center', paddingHorizontal: 16 },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
});
