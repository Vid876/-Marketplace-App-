import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import Card from '../components/Card';
import { SocialAPI } from '../services/api';
import { timeAgo } from '../utils/format';
import type { RootStackParamList } from '../navigation/types';

interface Comment {
  _id?: string;
  userId: string | { _id: string; name?: string };
  text: string;
  timestamp: string;
}

interface SocialPostDoc {
  _id: string;
  content: string;
  photos: string[];
  likes: string[];
  comments: Comment[];
  createdAt: string;
  userId: { _id: string; name: string; profilePhoto?: string; city?: string };
}

type Props = StackScreenProps<RootStackParamList, 'SocialPostDetail'>;

export default function SocialPostDetailScreen({ route }: Props): JSX.Element {
  const { id } = route.params;
  const [post, setPost] = useState<SocialPostDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');

  useEffect(() => {
    SocialAPI.get(id)
      .then((r) => setPost(r.post))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }
  if (!post) return <Text style={{ padding: 20 }}>Not found.</Text>;

  const like = async (): Promise<void> => {
    const { post: p } = await SocialAPI.like(post._id);
    setPost(p);
  };

  const comment = async (): Promise<void> => {
    if (!text.trim()) return;
    const { post: p } = await SocialAPI.comment(post._id, text.trim());
    setPost(p);
    setText('');
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#f5f6f8' }}>
      <FlatList
        ListHeaderComponent={
          <Card>
            <View style={styles.row}>
              {post.userId.profilePhoto ? (
                <Image source={{ uri: post.userId.profilePhoto }} style={styles.avatar} />
              ) : (
                <View style={styles.avatar} />
              )}
              <View style={{ marginLeft: 10 }}>
                <Text style={{ fontWeight: '700' }}>{post.userId.name}</Text>
                <Text style={styles.meta}>
                  {post.userId.city ?? ''} · {timeAgo(post.createdAt)}
                </Text>
              </View>
            </View>
            <Text style={{ marginTop: 10 }}>{post.content}</Text>
            {post.photos[0] && (
              <Image source={{ uri: post.photos[0] }} style={styles.photo} />
            )}
            <View style={styles.actions}>
              <Pressable onPress={like}>
                <Text>❤ {post.likes.length}</Text>
              </Pressable>
              <Text>💬 {post.comments.length}</Text>
            </View>
          </Card>
        }
        data={post.comments}
        keyExtractor={(_, i) => String(i)}
        renderItem={({ item }) => (
          <View style={styles.comment}>
            <Text style={styles.commentText}>{item.text}</Text>
            <Text style={styles.meta}>{timeAgo(item.timestamp)}</Text>
          </View>
        )}
      />
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Add a comment..."
          value={text}
          onChangeText={setText}
        />
        <Pressable style={styles.send} onPress={comment}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>Send</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#cbd5e1' },
  meta: { color: '#6b7280', fontSize: 12 },
  photo: { width: '100%', height: 220, borderRadius: 8, marginTop: 10, backgroundColor: '#eee' },
  actions: { flexDirection: 'row', gap: 20, marginTop: 10 },
  comment: { padding: 12, marginHorizontal: 12, backgroundColor: '#fff', marginTop: 6, borderRadius: 8 },
  commentText: { color: '#111' },
  inputRow: {
    flexDirection: 'row',
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
  },
  send: { backgroundColor: '#2563eb', paddingHorizontal: 16, borderRadius: 18, justifyContent: 'center' },
});
