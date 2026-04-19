import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { Socket } from 'socket.io-client';
import { ChatAPI } from '../services/api';
import { getSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';
import type { RootStackParamList } from '../navigation/types';

interface Message {
  senderId: string;
  text: string;
  timestamp: string;
  read?: boolean;
}

type Props = StackScreenProps<RootStackParamList, 'Chat'>;

export default function ChatScreen({ route, navigation }: Props): JSX.Element {
  const { chatId, otherUserName } = route.params;
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const listRef = useRef<FlatList<Message>>(null);

  useEffect(() => {
    if (otherUserName) navigation.setOptions({ title: otherUserName });
  }, [navigation, otherUserName]);

  useEffect(() => {
    let active = true;
    (async (): Promise<void> => {
      const sock = await getSocket();
      if (!active) return;
      socketRef.current = sock;
      sock.emit('join-chat', chatId);
      sock.on(
        'receive-message',
        (payload: { chatId: string; message: Message }) => {
          if (payload.chatId !== chatId) return;
          setMessages((m) => [...m, payload.message]);
        },
      );
      sock.on('typing-indicator', (payload: { userId: string; isTyping: boolean }) => {
        if (payload.userId === user?.id) return;
        setTyping(payload.isTyping ? 'typing...' : null);
      });
      const { chat } = await ChatAPI.get(chatId);
      setMessages(
        chat.messages.map((m: { senderId: string; text: string; timestamp: string; read?: boolean }) => ({
          senderId: String(m.senderId),
          text: m.text,
          timestamp: m.timestamp,
          read: m.read,
        })),
      );
    })();
    return () => {
      active = false;
      socketRef.current?.emit('leave-chat', chatId);
      socketRef.current?.off('receive-message');
      socketRef.current?.off('typing-indicator');
    };
  }, [chatId, user?.id]);

  useEffect(() => {
    listRef.current?.scrollToEnd({ animated: true });
  }, [messages.length]);

  const send = (): void => {
    const t = text.trim();
    if (!t) return;
    socketRef.current?.emit('send-message', { chatId, text: t });
    setText('');
  };

  const onChangeText = (v: string): void => {
    setText(v);
    socketRef.current?.emit('typing-indicator', { chatId, isTyping: v.length > 0 });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={{ padding: 12 }}
        renderItem={({ item }) => {
          const mine = item.senderId === user?.id;
          return (
            <View style={[styles.bubbleWrap, { alignItems: mine ? 'flex-end' : 'flex-start' }]}>
              <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
                <Text style={mine ? styles.textMine : styles.textTheirs}>{item.text}</Text>
              </View>
            </View>
          );
        }}
      />
      {typing && <Text style={styles.typing}>{typing}</Text>}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Message..."
          value={text}
          onChangeText={onChangeText}
        />
        <Pressable style={styles.send} onPress={send}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>Send</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6f8' },
  bubbleWrap: { marginVertical: 4 },
  bubble: { maxWidth: '80%', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16 },
  bubbleMine: { backgroundColor: '#2563eb' },
  bubbleTheirs: { backgroundColor: '#e5e7eb' },
  textMine: { color: '#fff' },
  textTheirs: { color: '#111' },
  typing: { paddingHorizontal: 16, color: '#6b7280', fontStyle: 'italic' },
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
