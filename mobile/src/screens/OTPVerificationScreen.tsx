import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import Button from '../components/Button';
import { AuthAPI } from '../services/api';
import type { StackScreenProps } from '@react-navigation/stack';
import type { AuthStackParamList } from '../navigation/types';

type Props = StackScreenProps<AuthStackParamList, 'OTPVerification'>;

export default function OTPVerificationScreen({ route, navigation }: Props): JSX.Element {
  const { phone } = route.params;
  const [otp, setOtp] = useState('');
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async (): Promise<void> => {
      try {
        const res = await AuthAPI.sendOtp(phone);
        if (res.devOtp) setDevOtp(res.devOtp);
      } catch (err) {
        Alert.alert('Could not send OTP', (err as Error).message);
      }
    })();
  }, [phone]);

  const verify = async (): Promise<void> => {
    if (!otp) return;
    try {
      setBusy(true);
      await AuthAPI.verifyOtp(phone, otp);
      Alert.alert('Verified', 'Your phone number is verified.');
      navigation.goBack();
    } catch (err) {
      Alert.alert('Invalid OTP', (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verify phone</Text>
      <Text style={styles.subtitle}>
        An OTP has been sent to {phone}.{devOtp ? ` (Dev OTP: ${devOtp})` : ''}
      </Text>
      <TextInput
        style={styles.input}
        placeholder="Enter OTP"
        keyboardType="number-pad"
        value={otp}
        onChangeText={setOtp}
      />
      <Button title={busy ? 'Verifying...' : 'Verify'} onPress={verify} disabled={busy} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: '700', marginTop: 80, marginBottom: 4 },
  subtitle: { color: '#666', marginBottom: 24 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 18,
    letterSpacing: 4,
    textAlign: 'center',
  },
});
