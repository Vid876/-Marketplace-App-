import React, { useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import Button from '../components/Button';
import { useLocationCtx } from '../context/LocationContext';
import { SocialAPI } from '../services/api';
import type { RootStackParamList } from '../navigation/types';

export default function CreateSocialPostScreen(): JSX.Element {
  const [content, setContent] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  const [busy, setBusy] = useState(false);
  const { coords } = useLocationCtx();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const pick = async (): Promise<void> => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });
    if (!res.canceled) setPhotos((p) => [...p, ...res.assets.map((a) => a.uri)].slice(0, 5));
  };

  const submit = async (): Promise<void> => {
    if (!content.trim()) return;
    try {
      setBusy(true);
      await SocialAPI.create({
        content,
        photos,
        visibility,
        lng: coords?.lng,
        lat: coords?.lat,
      });
      navigation.goBack();
    } catch (err) {
      Alert.alert('Failed', (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#fff', padding: 16 }}>
      <TextInput
        style={styles.input}
        placeholder="What's on your mind?"
        value={content}
        onChangeText={setContent}
        multiline
      />
      <ScrollView horizontal style={{ marginTop: 8 }}>
        {photos.map((u) => (
          <Image key={u} source={{ uri: u }} style={styles.photo} />
        ))}
        {photos.length < 5 && (
          <Pressable style={styles.add} onPress={pick}>
            <Text style={{ color: '#2563eb' }}>+ Photo</Text>
          </Pressable>
        )}
      </ScrollView>

      <View style={styles.visRow}>
        <Pressable
          style={[styles.visChip, visibility === 'public' && styles.visActive]}
          onPress={() => setVisibility('public')}
        >
          <Text style={visibility === 'public' ? styles.visTextActive : styles.visText}>
            Public
          </Text>
        </Pressable>
        <Pressable
          style={[styles.visChip, visibility === 'private' && styles.visActive]}
          onPress={() => setVisibility('private')}
        >
          <Text style={visibility === 'private' ? styles.visTextActive : styles.visText}>
            Followers only
          </Text>
        </Pressable>
      </View>

      <View style={{ height: 20 }} />
      <Button title={busy ? 'Posting...' : 'Post'} onPress={submit} disabled={busy} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    minHeight: 120,
    textAlignVertical: 'top',
    fontSize: 15,
  },
  photo: { width: 72, height: 72, borderRadius: 8, marginRight: 8, backgroundColor: '#eee' },
  add: {
    width: 72,
    height: 72,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bcd',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  visRow: { flexDirection: 'row', marginTop: 16, gap: 8 },
  visChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#eef2ff',
    marginRight: 8,
  },
  visActive: { backgroundColor: '#2563eb' },
  visText: { color: '#2563eb' },
  visTextActive: { color: '#fff', fontWeight: '700' },
});
