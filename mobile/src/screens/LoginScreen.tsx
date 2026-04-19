import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/Button';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';
import type { StackScreenProps } from '@react-navigation/stack';
import type { AuthStackParamList } from '../navigation/types';
import { colors, shadow, spacing } from '../theme/theme';

type Props = StackScreenProps<AuthStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props): JSX.Element {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (): Promise<void> => {
    if (!email || !password) {
      Alert.alert('Missing info', 'Email and password are required.');
      return;
    }
    try {
      setBusy(true);
      await login(email.trim(), password);
    } catch (err) {
      Alert.alert('Login failed', (err as Error).message);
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
        <View style={styles.heroBadge}>
          <Ionicons name="compass" size={34} color="#fff" />
        </View>
        <Text style={styles.brand}>Hyperlocal</Text>
        <Text style={styles.brandSub}>Your neighbourhood, on demand</Text>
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
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>Log in to find people around you</Text>

            <View style={{ height: spacing.lg }} />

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
              label="Password"
              icon="lock-closed-outline"
              placeholder="••••••••"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            <Pressable style={{ alignSelf: 'flex-end', marginBottom: spacing.md }}>
              <Text style={styles.link}>Forgot password?</Text>
            </Pressable>

            <Button
              title={busy ? 'Signing in…' : 'Log in'}
              icon="log-in-outline"
              onPress={onSubmit}
              loading={busy}
              size="lg"
            />

            <View style={styles.dividerRow}>
              <View style={styles.divider} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.divider} />
            </View>

            <Button
              title="Create an account"
              variant="outline"
              icon="person-add-outline"
              onPress={() => navigation.navigate('Register')}
            />
          </View>

          <Text style={styles.footer}>
            Made with{' '}
            <Text style={{ color: colors.accent }}>♥</Text>
            {' '}for Purvanchal
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  topHero: {
    paddingTop: 72,
    paddingBottom: 72,
    paddingHorizontal: spacing.xxl,
    alignItems: 'flex-start',
    borderBottomLeftRadius: 48,
    borderBottomRightRadius: 48,
  },
  heroBadge: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  brand: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  brandSub: {
    color: 'rgba(255,255,255,0.88)',
    marginTop: 4,
    fontSize: 14,
    fontWeight: '500',
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  card: {
    marginTop: -48,
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: spacing.xxl,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.3,
  },
  subtitle: {
    marginTop: 4,
    color: colors.textMuted,
    fontSize: 14,
  },
  link: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 13,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  divider: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: {
    marginHorizontal: spacing.md,
    color: colors.textSubtle,
    fontSize: 12,
    fontWeight: '600',
  },
  footer: {
    textAlign: 'center',
    marginTop: spacing.xxl,
    color: colors.textSubtle,
    fontSize: 12,
  },
});
