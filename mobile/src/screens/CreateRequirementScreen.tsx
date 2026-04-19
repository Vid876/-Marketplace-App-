import React, { useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/Button';
import Input from '../components/Input';
import GradientHeader from '../components/GradientHeader';
import Chip from '../components/Chip';
import { useLocationCtx } from '../context/LocationContext';
import { RequirementAPI } from '../services/api';
import { colors, radius, shadow, spacing } from '../theme/theme';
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
  const [rad, setRad] = useState<number>(5000);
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
        setCategoryLabel(sub ? sub : 'Main category');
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
        radius: rad,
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
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <GradientHeader
        icon="add-circle"
        title="Post a Requirement"
        subtitle="Tell your neighbourhood what you need"
      />
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 140 }}
      >
        <Text style={styles.label}>Category</Text>
        <Pressable style={styles.categoryRow} onPress={pickCategory}>
          <View style={styles.categoryIcon}>
            <Ionicons name="grid-outline" size={18} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.categoryText,
                { color: categoryId ? colors.text : colors.textSubtle },
              ]}
            >
              {categoryId ? categoryLabel : 'Pick a category'}
            </Text>
            {subcategory ? (
              <Text style={styles.categorySub}>{subcategory}</Text>
            ) : null}
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textSubtle} />
        </Pressable>

        <Input
          label="Title"
          icon="pencil-outline"
          placeholder="Need a plumber this afternoon…"
          value={title}
          onChangeText={setTitle}
        />
        <Input
          label="Description"
          icon="document-text-outline"
          placeholder="Add more details so nearby people can help you quickly"
          value={description}
          onChangeText={setDescription}
          multiline
          style={{ height: 110, textAlignVertical: 'top' }}
        />

        <Text style={styles.label}>Photos (up to 5)</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingRight: spacing.md }}
        >
          {photos.map((u) => (
            <Image key={u} source={{ uri: u }} style={styles.photo} />
          ))}
          {photos.length < 5 && (
            <Pressable style={styles.addPhoto} onPress={pickPhotos}>
              <Ionicons name="camera-outline" size={22} color={colors.primary} />
              <Text style={styles.addPhotoText}>Add</Text>
            </Pressable>
          )}
        </ScrollView>

        <Text style={styles.label}>Reach radius</Text>
        <View style={styles.row}>
          {RADIUS.map((r) => (
            <Chip
              key={r.value}
              label={r.label}
              icon="radio-outline"
              active={rad === r.value}
              onPress={() => setRad(r.value)}
            />
          ))}
        </View>

        <View style={styles.summary}>
          <View style={styles.summaryIcon}>
            <Ionicons name="information-circle" size={16} color={colors.primary} />
          </View>
          <Text style={styles.summaryText}>
            Your post will be visible to people within{' '}
            <Text style={{ fontWeight: '800', color: colors.primary }}>
              {(rad / 1000).toFixed(0)} km
            </Text>{' '}
            of your current location.
          </Text>
        </View>

        <View style={{ height: spacing.md }} />

        <Button
          title={busy ? 'Posting…' : 'Post Requirement'}
          icon="send-outline"
          onPress={submit}
          loading={busy}
          size="lg"
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    marginTop: spacing.md,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: '#fff',
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    minHeight: 60,
  },
  categoryIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryText: { fontSize: 15, fontWeight: '600' },
  categorySub: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  photo: {
    width: 84,
    height: 84,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    marginRight: 10,
  },
  addPhoto: {
    width: 84,
    height: 84,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  addPhotoText: { color: colors.primary, fontWeight: '700', fontSize: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.sm },
  summary: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: '#EEF2FF',
    padding: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.md,
    alignItems: 'flex-start',
    ...shadow.sm,
  },
  summaryIcon: { marginTop: 1 },
  summaryText: { flex: 1, color: colors.text, fontSize: 13, lineHeight: 18 },
});
