// ════════════════════════════════════════════════════════════
// SetupScreen.tsx
// ════════════════════════════════════════════════════════════
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Switch,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppStore } from '../store/useAppStore';
import { sbQuery } from '../services';

type SetupProps = NativeStackScreenProps<RootStackParamList, 'Setup'>;

export function SetupScreen({ navigation }: SetupProps) {
  const [step, setStep]       = useState(0);
  const [dispName, setName]   = useState('');
  const [phone, setPhone]     = useState('');
  const [alertDays, setAlertDays] = useState({ 14: true, 7: true, 5: true, 2: true, 1: true } as Record<number, boolean>);

  const user       = useAppStore((s) => s.currentUser)!;
  const setUser    = useAppStore((s) => s.setCurrentUser);
  const adminCreds = useAppStore((s) => s.adminCreds);

  async function finish() {
    const name = dispName || user.name;
    const prefs = { alerts: [14, 7, 5, 2, 1].filter((d) => alertDays[d]) };
    const updated = { ...user, name, phone, prefs };
    setUser(updated);
    try { await sbQuery(adminCreds, 'users', 'PATCH', { name, phone, prefs }, `?id=eq.${user.id}`); } catch {}
    // Navigate to App — the navigator will switch automatically via currentUser
  }

  const ALERT_LABELS: [number, string][] = [[14,'2 weeks'],[7,'1 week'],[5,'5 days'],[2,'2 days'],[1,'1 day']];

  return (
    <ScrollView style={s.container} contentContainerStyle={s.inner}>
      {/* Step dots */}
      <View style={s.dots}>
        {[0,1,2].map((i) => (
          <View key={i} style={[s.dot, i < step && s.dotDone, i === step && s.dotActive]} />
        ))}
      </View>

      {step === 0 && (
        <View>
          <Text style={s.title}>👋 Welcome aboard!</Text>
          <Text style={s.sub}>Let's personalise your experience in two quick steps.</Text>
          <Label>Display Name</Label>
          <TextInput style={s.input} value={dispName} onChangeText={setName}
            placeholder={user.name} placeholderTextColor={Colors.muted} />
          <Label>Phone (for SMS alerts)</Label>
          <TextInput style={s.input} value={phone} onChangeText={setPhone}
            placeholder="+15550001234" placeholderTextColor={Colors.muted} keyboardType="phone-pad" />
          <TouchableOpacity style={s.btn} onPress={() => setStep(1)}>
            <Text style={s.btnTxt}>Continue →</Text>
          </TouchableOpacity>
        </View>
      )}

      {step === 1 && (
        <View>
          <Text style={s.title}>🔔 Alert Preferences</Text>
          <Text style={s.sub}>When should we notify you before departure?</Text>
          {ALERT_LABELS.map(([d, label]) => (
            <View key={d} style={s.switchRow}>
              <Text style={s.switchLabel}>{label} before departure</Text>
              <Switch value={alertDays[d]} onValueChange={(v) => setAlertDays({ ...alertDays, [d]: v })}
                trackColor={{ true: Colors.accent }} />
            </View>
          ))}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
            <TouchableOpacity style={[s.btn, s.btnOutline, { flex: 1 }]} onPress={() => setStep(0)}>
              <Text style={{ color: Colors.text, fontWeight: '600' }}>← Back</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.btn, { flex: 2 }]} onPress={() => setStep(2)}>
              <Text style={s.btnTxt}>Continue →</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {step === 2 && (
        <View>
          <Text style={s.title}>✅ All set!</Text>
          <Text style={s.sub}>Your account is ready. Time to plan your first trip!</Text>
          <View style={s.summary}>
            <Text style={{ color: Colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 8 }}>ACCOUNT SUMMARY</Text>
            <Text style={s.sumRow}>👤 {dispName || user.name}</Text>
            <Text style={s.sumRow}>📧 {user.email}</Text>
            {phone ? <Text style={s.sumRow}>📱 {phone}</Text> : null}
            <Text style={s.sumRow}>🔔 Alerts: {[14,7,5,2,1].filter(d=>alertDays[d]).join(', ')} days before</Text>
          </View>
          <TouchableOpacity style={s.btn} onPress={finish}>
            <Text style={s.btnTxt}>🚀 Start Planning</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

function Label({ children }: { children: string }) {
  return <Text style={{ fontSize: 12, color: Colors.muted, fontWeight: '600', marginBottom: 5, marginTop: 12 }}>{children}</Text>;
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.warm },
  inner: { padding: 24, paddingTop: 60 },
  dots: { flexDirection: 'row', gap: 6, marginBottom: 28 },
  dot: { flex: 1, height: 5, borderRadius: 3, backgroundColor: Colors.border },
  dotActive: { backgroundColor: Colors.accent },
  dotDone: { backgroundColor: Colors.sage2 },
  title: { fontSize: 20, fontWeight: '700', color: Colors.text, marginBottom: 8 },
  sub: { fontSize: 14, color: Colors.muted, lineHeight: 20, marginBottom: 8 },
  input: { backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border, borderRadius: 9, paddingHorizontal: 13, paddingVertical: 10, fontSize: 15, color: Colors.text, marginBottom: 4 },
  btn: { backgroundColor: Colors.accent, borderRadius: 9, paddingVertical: 13, alignItems: 'center', marginTop: 8 },
  btnOutline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: Colors.border },
  btnTxt: { color: '#fff', fontWeight: '700', fontSize: 15 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.border },
  switchLabel: { fontSize: 14, color: Colors.text },
  summary: { backgroundColor: Colors.card2, borderRadius: 10, padding: 14, marginVertical: 16, borderWidth: 1, borderColor: Colors.border },
  sumRow: { fontSize: 14, color: Colors.text, marginBottom: 5 },
});

export default SetupScreen;