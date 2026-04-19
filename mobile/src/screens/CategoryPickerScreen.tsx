import React, { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { CategoryAPI } from '../services/api';
import type { RootStackParamList } from '../navigation/types';

interface CategoryDoc {
  _id: string;
  name: string;
  icon?: string;
  subcategories: Array<{ name: string; icon?: string }>;
}

type Props = StackScreenProps<RootStackParamList, 'CategoryPicker'>;

export default function CategoryPickerScreen({ route, navigation }: Props): JSX.Element {
  const { onPick } = route.params;
  const [categories, setCategories] = useState<CategoryDoc[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    CategoryAPI.list().then((r) => setCategories(r.categories)).catch(() => undefined);
  }, []);

  return (
    <FlatList
      data={categories}
      keyExtractor={(i) => i._id}
      renderItem={({ item }) => (
        <View>
          <Pressable
            style={styles.row}
            onPress={() => setExpandedId(expandedId === item._id ? null : item._id)}
          >
            <Text style={styles.name}>{item.name}</Text>
            <Text>{expandedId === item._id ? '-' : '+'}</Text>
          </Pressable>
          {expandedId === item._id &&
            item.subcategories.map((s) => (
              <Pressable
                key={s.name}
                style={styles.subRow}
                onPress={() => {
                  onPick(item._id, s.name);
                  navigation.goBack();
                }}
              >
                <Text style={styles.sub}>{s.name}</Text>
              </Pressable>
            ))}
          {expandedId === item._id && (
            <Pressable
              style={styles.subRow}
              onPress={() => {
                onPick(item._id, undefined);
                navigation.goBack();
              }}
            >
              <Text style={[styles.sub, { color: '#2563eb' }]}>Use main category only</Text>
            </Pressable>
          )}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
  },
  subRow: { padding: 14, paddingLeft: 32, borderBottomWidth: 1, borderBottomColor: '#f4f4f4' },
  name: { fontWeight: '600', fontSize: 15 },
  sub: { color: '#333' },
});
