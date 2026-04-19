import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { ChatAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { timeAgo } from '../utils/format';
import type { RootStackParamList } from '../navigation/types';

interface ChatDoc {
  _id: string;
  participants: Array<{ _id: string; name: string; profilePhoto?: string }>;
  messages: Array<{ text: string; timestamp: string; senderId: string }>;
  updatedAt: string;
}

export default function ChatListScreen(): JSX.Element {
  const [chats, setChats] = useState<ChatDoc[]>([]);
  const { user } = useAuth();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const load = useCallback(async (): Promise<void> => {
    try {
      const { chats: c } = await ChatAPI.list();
      setChats(c);
    } catch {
      // ignore
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <FlatList
      data={chats}
      keyExtractor={(i) => i._id}
      ListEmptyComponent={<Text style={styles.empty}>No chats yet.</Text>}
      renderItem={({ item }) => {
        const other = item.participants.find((p) => p._id !== user?.id) ?? item.participants[0];
        const last = item.messages[item.messages.length - 1];
        return (
          <Pressable
            style={styles.row}
            onPress={() =>
              navigation.navigate('Chat', { chatId: item._id, otherUserName: other.name })
            }
          >
            {other.profilePhoto ? (
              <Image source={{ uri: other.profilePhoto }} style={styles.avatar} />
            ) : (
              <View style={styles.avatar} />
            )}
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.name}>{other.name}</Text>
              <Text numberOfLines={1} style={styles.preview}>
                {last?.text ?? 'No messages yet'}
              </Text>
            </View>
            <Text style={styles.time}>{last ? timeAgo(last.timestamp) : ''}</Text>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
  },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#cbd5e1' },
  name: { fontWeight: '700' },
  preview: { color: '#6b7280', marginTop: 2 },
  time: { color: '#6b7280', fontSize: 12 },
  empty: { textAlign: 'center', color: '#666', marginTop: 40 },
});
