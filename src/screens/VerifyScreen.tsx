// ════════════════════════════════════════════════════════════
// VerifyScreen.tsx
// ════════════════════════════════════════════════════════════
import React, { useRef, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { Colors } from '../types';
import { useAppStore } from '../store/useAppStore';
import { sbQuery, sendVerificationEmail, hashPass } from '../services';

type Props = NativeStackScreenProps<RootStackParamList, 'Verify'>;

export function VerifyScreen({ route, navigation }: Props) {
  const { email, name } = route.params;
  const [digits, setDigits]   = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const inputs = useRef<(TextInput | null)[]>([]);

  const adminCreds = useAppStore((s) => s.adminCreds);
  const setUser    = useAppStore((s) => s.setCurrentUser);

  function handleDigit(val: string, idx: number) {
    const d = [...digits];
    d[idx] = val.replace(/\D/g, '').slice(-1);
    setDigits(d);
    if (val && idx < 5) inputs.current[idx + 1]?.focus();
    if (d.every((x) => x !== '')) verify(d.join(''));
  }

  function handleKeyPress(e: any, idx: number) {
    if (e.nativeEvent.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus();
    }
  }

  async function verify(code?: string) {
    const entered = code ?? digits.join('');
    if (entered.length < 6) { Alert.alert('Enter all 6 digits.'); return; }
    setLoading(true);
    try {
      const rows = await sbQuery<any[]>(
        adminCreds, 'pending_verifications', 'GET', null,
        `?email=eq.${encodeURIComponent(email)}&order=created_at.desc&limit=1`
      );
      if (!rows?.length || rows[0].code !== entered) {
        Alert.alert('Incorrect code', 'Please try again.');
        setLoading(false); return;
      }

      // Create user
      const newUser = await sbQuery<any[]>(adminCreds, 'users', 'POST', {
        email, name, pass_hash: rows[0].pass_hash,
        role: 'user', phone: '', prefs: { alerts: [14, 7, 5, 2, 1] },
        created_at: new Date().toISOString(),
      });

      // Clean up pending
      try { await sbQuery(adminCreds, 'pending_verifications', 'DELETE', null, `?email=eq.${encodeURIComponent(email)}`); } catch {}

      const uid = newUser?.[0]?.id ?? 'local_' + Date.now();

      // First user → admin
      let role: 'admin' | 'user' = 'user';
      try {
        const all = await sbQuery<any[]>(adminCreds, 'users', 'GET', null, '?select=id');
        if (all?.length === 1) {
          role = 'admin';
          await sbQuery(adminCreds, 'users', 'PATCH', { role: 'admin' }, `?id=eq.${uid}`);
        }
      } catch {}

      setUser({ id: uid, email, name, role, phone: '', prefs: { alerts: [14, 7, 5, 2, 1] } });
      navigation.replace('Setup');
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    try {
      await sbQuery(adminCreds, 'pending_verifications', 'PATCH', { code }, `?email=eq.${encodeURIComponent(email)}`);
      const sent = await sendVerificationEmail(adminCreds, email, name, code);
      Alert.alert(sent ? '✅ New code sent!' : '❌ Failed to resend. Check SendGrid config.');
    } catch (e: any) { Alert.alert('Error', e.message); }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.inner}>
        <Text style={styles.icon}>📧</Text>
        <Text style={styles.title}>Check Your Email</Text>
        <Text style={styles.sub}>6-digit code sent via SendGrid to {email}</Text>

        <View style={styles.codeRow}>
          {digits.map((d, i) => (
            <TextInput
              key={i} ref={(r) => { inputs.current[i] = r; }}
              style={styles.codeInput} value={d} maxLength={1}
              keyboardType="number-pad" onChangeText={(v) => handleDigit(v, i)}
              onKeyPress={(e) => handleKeyPress(e, i)} textAlign="center"
            />
          ))}
        </View>

        <TouchableOpacity style={[styles.btn, loading && { opacity: 0.6 }]}
          onPress={() => verify()} disabled={loading}>
          <Text style={styles.btnText}>{loading ? 'Verifying…' : 'Verify & Continue'}</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <TouchableOpacity onPress={resend}>
            <Text style={styles.link}>Resend code</Text>
          </TouchableOpacity>
          <Text style={{ color: Colors.muted }}> · </Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.link}>Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.warm },
  inner: { flex: 1, justifyContent: 'center', padding: 24, alignItems: 'center' },
  icon: { fontSize: 44, marginBottom: 12 },
  title: { fontSize: 22, fontWeight: '700', color: Colors.text },
  sub: { fontSize: 13, color: Colors.muted, marginTop: 6, textAlign: 'center' },
  codeRow: { flexDirection: 'row', gap: 10, marginVertical: 24 },
  codeInput: { width: 46, height: 54, borderRadius: 10, backgroundColor: Colors.card, borderWidth: 2, borderColor: Colors.border, fontSize: 22, fontWeight: '700', color: Colors.text },
  btn: { backgroundColor: Colors.accent, borderRadius: 9, paddingVertical: 13, paddingHorizontal: 40, alignSelf: 'stretch', alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  footer: { flexDirection: 'row', marginTop: 18, alignItems: 'center' },
  link: { color: Colors.accent, fontSize: 13 },
});

export default VerifyScreen;