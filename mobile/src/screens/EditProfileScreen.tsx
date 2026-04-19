import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { UserAPI } from '../services/api';
import type { RootStackParamList } from '../navigation/types';

export default function EditProfileScreen(): JSX.Element {
  const { user, refresh } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [bio, setBio] = useState('');
  const [city, setCity] = useState(user?.city ?? '');
  const [skills, setSkills] = useState('');
  const [busy, setBusy] = useState(false);
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  useEffect(() => {
    if (!user) return;
    UserAPI.get(user.id).then((r) => {
      setBio(r.user?.bio ?? '');
      setCity(r.user?.city ?? '');
      setSkills((r.user?.skills ?? []).join(', '));
    });
  }, [user]);

  const save = async (): Promise<void> => {
    try {
      setBusy(true);
      await UserAPI.updateMe({
        name,
        bio,
        city,
        skills: skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      await refresh();
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, padding: 16, backgroundColor: '#fff' }}>
      <Text style={styles.label}>Name</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} />
      <Text style={styles.label}>Bio</Text>
      <TextInput
        style={[styles.input, { minHeight: 100, textAlignVertical: 'top' }]}
        value={bio}
        onChangeText={setBio}
        multiline
      />
      <Text style={styles.label}>City</Text>
      <TextInput style={styles.input} value={city} onChangeText={setCity} />
      <Text style={styles.label}>Skills (comma-separated)</Text>
      <TextInput style={styles.input} value={skills} onChangeText={setSkills} />
      <View style={{ height: 20 }} />
      <Button title={busy ? 'Saving...' : 'Save'} onPress={save} disabled={busy} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  label: { fontWeight: '600', marginTop: 12, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, fontSize: 15 },
});
