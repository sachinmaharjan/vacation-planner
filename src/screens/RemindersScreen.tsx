// ════════════════════════════════════════════════════════════
// RemindersScreen.tsx
// ════════════════════════════════════════════════════════════
import { useEffect, useState as useState2 } from 'react';
import { View, ScrollView, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useAppStore as useStore2 } from '../store/useAppStore';
import { calcAlerts, fmtDate, callClaude, sendSMS, sendEmail, emailHtml } from '../services';
import type { Reminder } from '../types';
import { Colors as C } from '../types';
import { AppHeader as AH } from '../components/AppHeader';

export function RemindersScreen() {
  const trip        = useStore2((s) => s.tripData);
  const reminders   = useStore2((s) => s.reminders);
  const addR        = useStore2((s) => s.addReminder);
  const updateR     = useStore2((s) => s.updateReminder);
  const removeR     = useStore2((s) => s.removeReminder);
  const adminCreds  = useStore2((s) => s.adminCreds);
  const addLog      = useStore2((s) => s.addLogEntry);

  const [title, setTitle]       = useState2('');
  const [priority, setPriority] = useState2<Reminder['priority']>('med');
  const [remEmail, setRemEmail] = useState2('');
  const [remPhone, setRemPhone] = useState2('');
  const [alertDays, setAlertDays] = useState2({ 14: true, 7: true, 5: true, 2: true, 1: true } as Record<number, boolean>);
  const [aiLoading, setAiLoading] = useState2(false);

  function addReminder() {
    if (!title.trim()) { Alert.alert('Enter a title.'); return; }
    const days = [14,7,5,2,1].filter(d => alertDays[d]);
    const alerts = calcAlerts(trip.depart, days);
    addR({
      id: Date.now().toString(), title: title.trim(), priority,
      email: remEmail || trip.email, phone: remPhone || trip.phone,
      customDate: trip.depart, alertDays: days, alerts, done: false,
    });
    setTitle(''); setRemEmail(''); setRemPhone('');
  }

  async function sendNow(r: Reminder) {
    const msg = `⏰ Reminder: ${r.title}\n📍 ${trip.dest || 'your trip'} · Departs ${trip.depart || 'soon'}`;
    const phone = r.phone || trip.phone;
    const email = r.email || trip.email;
    if (phone) { try { await sendSMS(adminCreds, phone, msg); addLog({ time: new Date().toLocaleTimeString(), type: 'SMS', to: phone, msg: msg.slice(0,50), status: 'ok', err: '' }); } catch (e: any) { addLog({ time: new Date().toLocaleTimeString(), type: 'SMS', to: phone, msg: msg.slice(0,50), status: 'fail', err: e.message }); } }
    if (email) { try { await sendEmail(adminCreds, email, '⏰ ' + r.title, emailHtml('Trip Reminder', msg)); addLog({ time: new Date().toLocaleTimeString(), type: 'Email', to: email, msg: r.title, status: 'ok', err: '' }); } catch (e: any) { addLog({ time: new Date().toLocaleTimeString(), type: 'Email', to: email, msg: r.title, status: 'fail', err: e.message }); } }
    Alert.alert('✅ Sent!');
  }

  async function aiSuggest() {
    setAiLoading(true);
    try {
      const raw = await callClaude(`Trip: Destination:${trip.dest}, Departure:${trip.depart}, Members:${trip.members.join(',')}\nSuggest 8 travel reminders as JSON array:[{"title":"...","daysBefore":number,"priority":"high"|"med"|"low"}]. ONLY JSON.`);
      const items = JSON.parse(raw.replace(/```json|```/g, '').trim());
      const days = [14,7,5,2,1].filter(d => alertDays[d]);
      items.forEach((item: any) => {
        let base = trip.depart;
        if (base) { const d = new Date(base); d.setDate(d.getDate()-item.daysBefore); base = d.toISOString().split('T')[0]; }
        addR({ id: Date.now().toString() + Math.random(), title: item.title, priority: item.priority, email: trip.email, phone: trip.phone, customDate: base, alertDays: days, alerts: calcAlerts(base, days), done: false });
      });
      Alert.alert(`✅ Added ${items.length} AI reminders!`);
    } catch (e: any) { Alert.alert('AI Error', e.message); }
    finally { setAiLoading(false); }
  }

  const PRIORITY_COLOR = { high: C.red, med: C.yellow, low: C.green };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <AH title="Reminders" />
      <ScrollView contentContainerStyle={{ padding: 16 }}>

        {/* Add form */}
        <View style={rStyles.card}>
          <RRow>
            <RLabeledInput label="Title" value={title} onChangeText={setTitle} placeholder="e.g. Book hotel" />
          </RRow>
          <View style={rStyles.priorityRow}>
            {(['high','med','low'] as const).map(p => (
              <TouchableOpacity key={p} style={[rStyles.priorityBtn, priority===p && { backgroundColor: PRIORITY_COLOR[p] }]} onPress={() => setPriority(p)}>
                <Text style={[rStyles.priorityBtnTxt, priority===p && { color:'#fff' }]}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <RRow>
            <RLabeledInput label="Notify Email" value={remEmail} onChangeText={setRemEmail} placeholder="(trip email)" keyboardType="email-address" />
            <RLabeledInput label="Notify Phone" value={remPhone} onChangeText={setRemPhone} placeholder="(trip phone)" keyboardType="phone-pad" />
          </RRow>
          <Text style={rStyles.alertTitle}>Alert schedule before departure:</Text>
          <View style={rStyles.alertRow}>
            {([14,7,5,2,1] as const).map(d => (
              <TouchableOpacity key={d} style={[rStyles.alertChip, alertDays[d] && rStyles.alertChipOn]} onPress={() => setAlertDays({...alertDays,[d]:!alertDays[d]})}>
                <Text style={[rStyles.alertChipTxt, alertDays[d] && { color: C.accent2 }]}>{d}d</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={rStyles.addBtn} onPress={addReminder}>
            <Text style={{ color:'#fff', fontWeight:'700' }}>+ Add Reminder</Text>
          </TouchableOpacity>
        </View>

        {/* AI + Due */}
        <View style={{ flexDirection:'row', gap:8, marginBottom:12 }}>
          <TouchableOpacity style={[rStyles.actionBtn, { flex:1 }]} onPress={aiSuggest} disabled={aiLoading}>
            <Text style={{ color: C.accent, fontWeight:'600', fontSize:13 }}>{aiLoading ? '…' : '✨ AI Suggest'}</Text>
          </TouchableOpacity>
        </View>

        {/* List */}
        {!reminders.length && <Text style={{ color: C.muted, textAlign:'center', padding: 20 }}>No reminders yet.</Text>}
        {reminders.map((r, idx) => (
          <View key={r.id} style={[rStyles.remItem, { borderLeftColor: PRIORITY_COLOR[r.priority], opacity: r.done ? 0.5 : 1 }]}>
            <View style={{ flexDirection:'row', alignItems:'center', gap:8 }}>
              <TouchableOpacity onPress={() => updateR(r.id, { done: !r.done })}>
                <View style={[rStyles.checkbox, r.done && rStyles.checkboxDone]}>
                  {r.done && <Text style={{ color:'#fff', fontSize:10 }}>✓</Text>}
                </View>
              </TouchableOpacity>
              <Text style={[{ flex:1, fontWeight:'600', fontSize:14, color: C.text }, r.done && { textDecorationLine:'line-through', color: C.muted }]}>{r.title}</Text>
              <TouchableOpacity style={rStyles.sendBtn} onPress={() => sendNow(r)}>
                <Text style={{ color:'#fff', fontSize:11 }}>📡</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => removeR(r.id)} style={rStyles.delBtn}>
                <Text style={{ color: C.muted, fontSize:12 }}>🗑</Text>
              </TouchableOpacity>
            </View>
            {(r.email || r.phone) && (
              <Text style={rStyles.metaTxt}>{r.email ? `📧 ${r.email}` : ''}{r.email && r.phone ? '  ' : ''}{r.phone ? `📱 ${r.phone}` : ''}</Text>
            )}
            <View style={{ flexDirection:'row', flexWrap:'wrap', gap:4, marginTop:4 }}>
              {r.alerts.map((a, ai) => (
                <View key={ai} style={[rStyles.alertPill, a.sent && rStyles.alertPillSent]}>
                  <Text style={[rStyles.alertPillTxt, a.sent && { color: C.green }]}>{a.sent?'✓ ':''}{a.daysBefore}d: {fmtDate(a.date)}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

// ── Shared sub-components ────────────────────────────────────
function Card({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[styles.card, style]}>{children}</View>;
}
function Row({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[{ flexDirection: 'row', gap: 10 }, style]}>{children}</View>;
}
function LabeledInput({ label, ...rest }: any) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} placeholderTextColor={C.muted} autoCapitalize="none" {...rest} />
    </View>
  );
}
function RRow({ children }: { children: React.ReactNode }) { return <View style={{ flexDirection:'row', gap:10 }}>{children}</View>; }
function RLabeledInput({ label, ...rest }: any) {
  return (
    <View style={{ flex:1 }}>
      <Text style={rStyles.label}>{label}</Text>
      <TextInput style={rStyles.input} placeholderTextColor={C.muted} autoCapitalize="none" {...rest} />
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16 },
  card: { backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.border, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  label: { fontSize: 12, color: C.muted, fontWeight: '600', marginBottom: 3 },
  input: { backgroundColor: C.card2, borderWidth: 1, borderColor: C.border, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7, fontSize: 13, color: C.text },
  sectionLabel: { fontSize: 12, color: C.muted, fontWeight: '600', marginBottom: 8 },
  memberWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.card2, borderWidth: 1, borderColor: C.border, borderRadius: 20, paddingHorizontal: 9, paddingVertical: 3 },
  chipText: { fontSize: 12, color: C.text },
  chipX: { color: C.muted, fontSize: 15, lineHeight: 18 },
  addChip: { borderWidth: 1, borderColor: C.accent, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
  countdown: { alignItems: 'center', backgroundColor: C.blush, borderColor: C.border },
  cdVal: { fontSize: 30, fontWeight: '800', color: C.accent2, marginVertical: 4 },
  cdSub: { fontSize: 12, color: C.muted },
  progressBg: { width: '100%', height: 5, backgroundColor: C.border, borderRadius: 4, marginTop: 8, overflow: 'hidden' },
  progressFill: { height: 5, backgroundColor: C.sage2, borderRadius: 4 },
});

const rStyles = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.border },
  label: { fontSize: 12, color: C.muted, fontWeight: '600', marginBottom: 3 },
  input: { backgroundColor: C.card2, borderWidth: 1, borderColor: C.border, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7, fontSize: 13, color: C.text },
  priorityRow: { flexDirection:'row', gap:8, marginVertical:8 },
  priorityBtn: { flex:1, borderWidth:1, borderColor:C.border, borderRadius:8, paddingVertical:6, alignItems:'center' },
  priorityBtnTxt: { fontSize:12, fontWeight:'600', color:C.muted },
  alertTitle: { fontSize:12, fontWeight:'600', color:C.text, marginBottom:7, marginTop:4 },
  alertRow: { flexDirection:'row', gap:8, flexWrap:'wrap', marginBottom:10 },
  alertChip: { borderWidth:1, borderColor:C.border, borderRadius:12, paddingHorizontal:10, paddingVertical:4 },
  alertChipOn: { backgroundColor:C.card2, borderColor:C.accent },
  alertChipTxt: { fontSize:12, color:C.muted },
  addBtn: { backgroundColor:C.accent, borderRadius:8, paddingVertical:9, alignItems:'center', marginTop:4 },
  actionBtn: { borderWidth:1, borderColor:C.border, borderRadius:8, paddingVertical:8, alignItems:'center', backgroundColor:C.card },
  remItem: { backgroundColor:C.card, borderRadius:10, padding:10, marginBottom:6, borderLeftWidth:3, borderColor:C.border },
  checkbox: { width:18, height:18, borderRadius:4, borderWidth:1.5, borderColor:C.border, alignItems:'center', justifyContent:'center' },
  checkboxDone: { backgroundColor:C.accent, borderColor:C.accent },
  sendBtn: { backgroundColor:C.purple, borderRadius:6, padding:5 },
  delBtn: { padding:5 },
  metaTxt: { fontSize:11, color:C.muted, marginTop:4 },
  alertPill: { backgroundColor:C.card2, borderWidth:1, borderColor:C.sage, borderRadius:12, paddingHorizontal:6, paddingVertical:2 },
  alertPillSent: { backgroundColor:'#eaf2e8', borderColor:C.green },
  alertPillTxt: { fontSize:10, color:C.accent2 },
});

export default RemindersScreen;