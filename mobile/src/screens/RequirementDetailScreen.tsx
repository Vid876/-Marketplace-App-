import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import Button from '../components/Button';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { ChatAPI, RequirementAPI } from '../services/api';
import type { RootStackParamList } from '../navigation/types';
import { timeAgo } from '../utils/format';

interface PopulatedUser {
  _id: string;
  name: string;
  profilePhoto?: string;
  city?: string;
  bio?: string;
}

interface DetailPost {
  _id: string;
  title: string;
  description: string;
  photos: string[];
  createdAt: string;
  status: string;
  category?: { name: string };
  userId?: PopulatedUser;
  location: { coordinates: [number, number] };
}

type Props = StackScreenProps<RootStackParamList, 'RequirementDetail'>;

export default function RequirementDetailScreen({ route, navigation }: Props): JSX.Element {
  const { id } = route.params;
  const { user } = useAuth();
  const [post, setPost] = useState<DetailPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    RequirementAPI.get(id)
      .then((r) => setPost(r.post))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }
  if (!post) return <Text style={styles.missing}>Not found.</Text>;

  const isOwner = post.userId && user && post.userId._id === user.id;

  const openChat = async (): Promise<void> => {
    if (!post.userId) return;
    try {
      const { chat } = await ChatAPI.createOrGet(post.userId._id, post._id);
      navigation.navigate('Chat', { chatId: chat._id, otherUserName: post.userId.name });
    } catch (err) {
      Alert.alert('Error', (err as Error).message);
    }
  };

  const fulfill = async (): Promise<void> => {
    try {
      const { post: p } = await RequirementAPI.fulfill(post._id);
      setPost(p);
    } catch (err) {
      Alert.alert('Error', (err as Error).message);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f5f6f8' }}>
      <Card>
        <Text style={styles.title}>{post.title}</Text>
        <Text style={styles.meta}>
          {post.category?.name ?? ''} · {timeAgo(post.createdAt)} · Status: {post.status}
        </Text>
        {post.photos?.length > 0 && (
          <ScrollView horizontal style={{ marginTop: 10 }}>
            {post.photos.map((p) => (
              <Image key={p} source={{ uri: p }} style={styles.photo} />
            ))}
          </ScrollView>
        )}
        <Text style={styles.desc}>{post.description}</Text>
      </Card>

      {post.userId && (
        <Card>
          <Text style={styles.section}>Posted by</Text>
          <Text style={{ fontWeight: '700', marginTop: 4 }}>{post.userId.name}</Text>
          {post.userId.city ? <Text style={styles.meta}>{post.userId.city}</Text> : null}
          {post.userId.bio ? <Text style={{ marginTop: 4 }}>{post.userId.bio}</Text> : null}
        </Card>
      )}

      <View style={{ padding: 12 }}>
        {isOwner ? (
          <Button title="Mark Fulfilled" onPress={fulfill} />
        ) : (
          <Button title="Chat with Poster" onPress={openChat} />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  missing: { padding: 20, textAlign: 'center' },
  title: { fontSize: 20, fontWeight: '700' },
  meta: { color: '#6b7280', marginTop: 4, fontSize: 12 },
  photo: { width: 180, height: 140, borderRadius: 8, marginRight: 8, backgroundColor: '#eee' },
  desc: { marginTop: 10, color: '#1f2937', lineHeight: 20 },
  section: { color: '#6b7280', fontSize: 12, textTransform: 'uppercase' },
});
