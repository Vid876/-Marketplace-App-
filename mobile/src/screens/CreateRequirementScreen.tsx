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
import { RequirementAPI } from '../services/api';
import type { RootStackParamList } from '../navigation/types';

const RADIUS = [
  { label: '2 km', value: 2000 },
  { label: '5 km', value: 5000 },
  { label: '10 km', value: 10000 },
  { label: '25 km', value: 25000 },
];

export default function CreateRequirementScreen(): JSX.Element {
  const { coords } = useLocationCtx();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [categoryLabel, setCategoryLabel] = useState<string>('');
  const [subcategory, setSubcategory] = useState<string>('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [radius, setRadius] = useState<number>(5000);
  const [busy, setBusy] = useState(false);

  const pickPhotos = async (): Promise<void> => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: Math.max(0, 5 - photos.length),
      quality: 0.7,
    });
    if (!res.canceled) {
      setPhotos((p) => [...p, ...res.assets.map((a) => a.uri)].slice(0, 5));
    }
  };

  const pickCategory = (): void => {
    navigation.navigate('CategoryPicker', {
      onPick: (id: string, sub?: string) => {
        setCategoryId(id);
        setSubcategory(sub ?? '');
        setCategoryLabel(sub ? `${id.slice(-5)} · ${sub}` : 'Selected');
      },
    });
  };

  const submit = async (): Promise<void> => {
    if (!title || !categoryId) {
      Alert.alert('Missing info', 'Title and category are required.');
      return;
    }
    if (!coords) {
      Alert.alert('No location', 'Location permission is required to post.');
      return;
    }
    try {
      setBusy(true);
      await RequirementAPI.create({
        title,
        description,
        photos,
        category: categoryId,
        subcategory,
        lng: coords.lng,
        lat: coords.lat,
        radius,
      });
      Alert.alert('Posted', 'Your requirement is live.');
      setTitle('');
      setDescription('');
      setPhotos([]);
      setCategoryId(null);
      setCategoryLabel('');
      setSubcategory('');
    } catch (err) {
      Alert.alert('Failed', (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <Text style={styles.label}>Category</Text>
      <Pressable style={styles.pickerRow} onPress={pickCategory}>
        <Text style={{ color: categoryId ? '#111' : '#888' }}>
          {categoryId ? categoryLabel : 'Pick a category'}
        </Text>
      </Pressable>

      <Text style={styles.label}>Title</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} />

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, { height: 110, textAlignVertical: 'top' }]}
        value={description}
        onChangeText={setDescription}
        multiline
      />

      <Text style={styles.label}>Photos (up to 5)</Text>
      <ScrollView horizontal>
        {photos.map((u) => (
          <Image key={u} source={{ uri: u }} style={styles.photo} />
        ))}
        {photos.length < 5 && (
          <Pressable style={styles.addPhoto} onPress={pickPhotos}>
            <Text style={{ color: '#2563eb' }}>+ Add</Text>
          </Pressable>
        )}
      </ScrollView>

      <Text style={styles.label}>Radius</Text>
      <View style={styles.row}>
        {RADIUS.map((r) => (
          <Pressable
            key={r.value}
            style={[styles.chip, radius === r.value && styles.chipActive]}
            onPress={() => setRadius(r.value)}
          >
            <Text style={radius === r.value ? styles.chipTextActive : styles.chipText}>
              {r.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={{ height: 16 }} />
      <Button title={busy ? 'Posting...' : 'Post Requirement'} onPress={submit} disabled={busy} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  label: { fontWeight: '600', marginTop: 12, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, fontSize: 15 },
  pickerRow: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#eef2ff',
    marginRight: 6,
    marginBottom: 6,
  },
  chipActive: { backgroundColor: '#2563eb' },
  chipText: { color: '#2563eb' },
  chipTextActive: { color: '#fff', fontWeight: '700' },
  photo: { width: 72, height: 72, borderRadius: 8, marginRight: 8, backgroundColor: '#eee' },
  addPhoto: {
    width: 72,
    height: 72,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bcd',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
