import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Button from '../components/Button';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';
import type { StackScreenProps } from '@react-navigation/stack';
import type { AuthStackParamList } from '../navigation/types';
import { colors, shadow, spacing } from '../theme/theme';

type Props = StackScreenProps<AuthStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props): JSX.Element {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (): Promise<void> => {
    if (!name || !email || !password) {
      Alert.alert('Missing info', 'Name, email and password are required.');
      return;
    }
    try {
      setBusy(true);
      await register({ name, email: email.trim(), phone: phone.trim() || undefined, password });
      if (phone) navigation.navigate('OTPVerification', { phone });
    } catch (err) {
      Alert.alert('Registration failed', (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientMid, colors.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.topHero}
      >
        <Text style={styles.brand}>Join Hyperlocal</Text>
        <Text style={styles.brandSub}>Create an account in under a minute</Text>
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.card, shadow.lg]}>
            <Text style={styles.title}>Create account</Text>
            <Text style={styles.subtitle}>We just need a few details</Text>

            <View style={{ height: spacing.lg }} />

            <Input
              label="Full name"
              icon="person-outline"
              placeholder="Amit Singh"
              value={name}
              onChangeText={setName}
            />
            <Input
              label="Email"
              icon="mail-outline"
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <Input
              label="Phone (optional)"
              icon="call-outline"
              placeholder="98xxxxxxxx"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
            <Input
              label="Password"
              icon="lock-closed-outline"
              placeholder="At least 6 characters"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            <View style={{ height: spacing.sm }} />

            <Button
              title={busy ? 'Creating…' : 'Sign up'}
              icon="checkmark-circle-outline"
              onPress={onSubmit}
              loading={busy}
              size="lg"
            />

            <View style={{ height: spacing.md }} />

            <Button
              title="I already have an account"
              variant="ghost"
              onPress={() => navigation.navigate('Login')}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  topHero: {
    paddingTop: 72,
    paddingBottom: 56,
    paddingHorizontal: spacing.xxl,
    borderBottomLeftRadius: 48,
    borderBottomRightRadius: 48,
  },
  brand: { color: '#fff', fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  brandSub: { color: 'rgba(255,255,255,0.88)', marginTop: 4, fontSize: 14, fontWeight: '500' },
  scroll: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxxl },
  card: {
    marginTop: -32,
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: spacing.xxl,
  },
  title: { fontSize: 22, fontWeight: '800', color: colors.text, letterSpacing: -0.3 },
  subtitle: { marginTop: 4, color: colors.textMuted, fontSize: 14 },
});
