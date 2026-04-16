import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { Colors } from '../types';
import { useAppStore } from '../store/useAppStore';
import { sbQuery, hashPass, sendVerificationEmail } from '../services';

type Props = NativeStackScreenProps<RootStackParamList, 'Auth'>;

export default function AuthScreen({ navigation }: Props) {
  const [tab, setTab]         = useState<'signup' | 'login'>('signup');
  const [name, setName]       = useState('');
  const [email, setEmail]     = useState('');
  const [pass, setPass]       = useState('');
  const [liEmail, setLiEmail] = useState('');
  const [liPass, setLiPass]   = useState('');
  const [loading, setLoading] = useState(false);

  const adminCreds  = useAppStore((s) => s.adminCreds);
  const setUser     = useAppStore((s) => s.setCurrentUser);

  // ── Sign Up ────────────────────────────────────────────────
  async function doSignUp() {
    if (!name || !email || !pass) { Alert.alert('Please fill in all fields.'); return; }
    if (pass.length < 8)          { Alert.alert('Password must be at least 8 characters.'); return; }
    if (!email.includes('@'))     { Alert.alert('Enter a valid email address.'); return; }
    if (!adminCreds.sgKey || !adminCreds.sgFrom) {
      Alert.alert('Setup required', 'An admin must configure SendGrid before accounts can be created.');
      return;
    }
    setLoading(true);
    try {
      // Check for existing account
      const existing = await sbQuery<any[]>(
        adminCreds, 'users', 'GET', null,
        `?email=eq.${encodeURIComponent(email)}`
      );
      if (existing?.length) {
        Alert.alert('Account exists', 'An account with this email already exists. Please sign in.');
        setLoading(false); return;
      }

      const code = Math.floor(100000 + Math.random() * 900000).toString();

      // Store pending verification
      await sbQuery(adminCreds, 'pending_verifications', 'POST', {
        email, name,
        pass_hash: hashPass(pass, email),
        code,
        created_at: new Date().toISOString(),
      });

      const sent = await sendVerificationEmail(adminCreds, email, name, code);
      if (!sent) {
        Alert.alert('Email failed', 'Could not send verification email. Check SendGrid config.');
        setLoading(false); return;
      }

      navigation.navigate('Verify', { email, name });
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  }

  // ── Login ──────────────────────────────────────────────────
  async function doLogin() {
    if (!liEmail || !liPass) { Alert.alert('Enter email and password.'); return; }
    setLoading(true);
    try {
      const rows = await sbQuery<any[]>(
        adminCreds, 'users', 'GET', null,
        `?email=eq.${encodeURIComponent(liEmail)}&limit=1`
      );
      if (!rows?.length) {
        Alert.alert('Not found', 'No account found with this email.');
        setLoading(false); return;
      }
      if (rows[0].pass_hash !== hashPass(liPass, liEmail)) {
        Alert.alert('Incorrect password');
        setLoading(false); return;
      }
      const u = rows[0];
      setUser({ id: u.id, email: u.email, name: u.name, role: u.role ?? 'user', phone: u.phone ?? '', prefs: u.prefs ?? { alerts: [14,7,5,2,1] } });
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
        {/* Logo */}
        <View style={styles.logo}>
          <Text style={styles.logoIcon}>✈️</Text>
          <Text style={styles.logoTitle}>Vacation Planner</Text>
          <Text style={styles.logoSub}>Your AI-powered travel companion</Text>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {(['signup', 'login'] as const).map((t) => (
            <TouchableOpacity
              key={t} style={[styles.tabBtn, tab === t && styles.tabBtnActive]}
              onPress={() => setTab(t)}
            >
              <Text style={[styles.tabLabel, tab === t && styles.tabLabelActive]}>
                {t === 'signup' ? 'Create Account' : 'Sign In'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Sign Up */}
        {tab === 'signup' && (
          <View>
            <Field label="Full Name">
              <TextInput style={styles.input} value={name} onChangeText={setName}
                placeholder="Jane Smith" placeholderTextColor={Colors.muted} autoCapitalize="words" />
            </Field>
            <Field label="Email Address">
              <TextInput style={styles.input} value={email} onChangeText={setEmail}
                placeholder="jane@email.com" placeholderTextColor={Colors.muted}
                keyboardType="email-address" autoCapitalize="none" />
            </Field>
            <Field label="Password">
              <TextInput style={styles.input} value={pass} onChangeText={setPass}
                placeholder="Min. 8 characters" placeholderTextColor={Colors.muted} secureTextEntry />
            </Field>
            <TouchableOpacity style={[styles.primaryBtn, loading && styles.btnDisabled]}
              onPress={doSignUp} disabled={loading}>
              <Text style={styles.primaryBtnText}>
                {loading ? 'Creating account…' : 'Create Account & Send Verification'}
              </Text>
            </TouchableOpacity>
            <Text style={styles.hint}>A 6-digit code will be sent via SendGrid to verify your account.</Text>
          </View>
        )}

        {/* Login */}
        {tab === 'login' && (
          <View>
            <Field label="Email Address">
              <TextInput style={styles.input} value={liEmail} onChangeText={setLiEmail}
                placeholder="jane@email.com" placeholderTextColor={Colors.muted}
                keyboardType="email-address" autoCapitalize="none" />
            </Field>
            <Field label="Password">
              <TextInput style={styles.input} value={liPass} onChangeText={setLiPass}
                placeholder="Your password" placeholderTextColor={Colors.muted}
                secureTextEntry onSubmitEditing={doLogin} />
            </Field>
            <TouchableOpacity style={[styles.primaryBtn, loading && styles.btnDisabled]}
              onPress={doLogin} disabled={loading}>
              <Text style={styles.primaryBtnText}>{loading ? 'Signing in…' : 'Sign In'}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ fontSize: 12, color: Colors.muted, fontWeight: '600', marginBottom: 5 }}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.warm },
  inner: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logo: { alignItems: 'center', marginBottom: 28 },
  logoIcon: { fontSize: 44 },
  logoTitle: { fontSize: 22, fontWeight: '700', color: Colors.text, marginTop: 8 },
  logoSub: { fontSize: 13, color: Colors.muted, marginTop: 4 },
  tabs: { flexDirection: 'row', backgroundColor: Colors.card2, borderRadius: 10, padding: 4, marginBottom: 22, borderWidth: 1, borderColor: Colors.border },
  tabBtn: { flex: 1, paddingVertical: 9, borderRadius: 8, alignItems: 'center' },
  tabBtnActive: { backgroundColor: Colors.accent },
  tabLabel: { fontSize: 13, fontWeight: '600', color: Colors.muted },
  tabLabelActive: { color: '#fff' },
  input: { backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border, borderRadius: 9, paddingHorizontal: 13, paddingVertical: 10, fontSize: 15, color: Colors.text },
  primaryBtn: { backgroundColor: Colors.accent, borderRadius: 9, paddingVertical: 13, alignItems: 'center', marginTop: 4 },
  btnDisabled: { opacity: 0.6 },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  hint: { textAlign: 'center', fontSize: 12, color: Colors.muted, marginTop: 12, lineHeight: 18 },
});