// ════════════════════════════════════════════════════════════
// AdminModal.tsx
// ════════════════════════════════════════════════════════════
import React, { useState as useState2, useEffect } from 'react';
import { Modal, KeyboardAvoidingView, Platform } from 'react-native';
import { useAppStore as useStore2 } from '../store/useAppStore';
import { sbQuery as sbQ } from '../services';
import type { AdminCreds } from '../types';

function AdminModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { adminCreds, setAdminCreds, clearAdminCreds } = useStore2();
  const [form, setForm] = useState2<AdminCreds>({ ...adminCreds });
  const [testing, setTesting] = useState2(false);
  const [testResult, setTestResult] = useState2('');

  useEffect(() => { if (visible) setForm({ ...adminCreds }); }, [visible]);

  function patch(key: keyof AdminCreds, val: string) { setForm((f) => ({ ...f, [key]: val })); }

  async function testSB() {
    setTesting(true); setTestResult('Testing…');
    try {
      const res = await fetch(`${form.sbUrl}/rest/v1/`, { headers: { apikey: form.sbKey, Authorization: `Bearer ${form.sbKey}` } });
      setTestResult(res.ok ? '✅ Connected to Supabase!' : `❌ Failed (${res.status})`);
    } catch (e: any) { setTestResult('❌ ' + e.message); }
    finally { setTesting(false); }
  }

  function save() { setAdminCreds(form); onClose(); Alert.alert('✅ Settings saved!'); }
  function clear() { clearAdminCreds(); setForm({ sbUrl:'',sbKey:'',twSid:'',twToken:'',twFrom:'',sgKey:'',sgFrom:'',sgName:'' }); Alert.alert('Cleared'); }

  const aStyles = StyleSheet.create({
    overlay: { flex:1, backgroundColor:'rgba(80,70,60,.5)', justifyContent:'center', padding:16 },
    box: { backgroundColor: Colors.card, borderRadius:14, padding:18, borderWidth:1, borderColor:Colors.border },
    title: { fontSize:16, fontWeight:'700', color:Colors.text, marginBottom:14 },
    section: { fontSize:13, fontWeight:'700', color:Colors.accent2, marginBottom:8, marginTop:12, borderBottomWidth:1, borderBottomColor:Colors.border, paddingBottom:4 },
    label: { fontSize:11, color:Colors.muted, fontWeight:'600', marginBottom:3 },
    input: { backgroundColor:Colors.card2, borderWidth:1, borderColor:Colors.border, borderRadius:8, paddingHorizontal:10, paddingVertical:7, fontSize:13, color:Colors.text, marginBottom:8 },
    row: { flexDirection:'row', gap:8 },
    btn: { flex:1, borderRadius:8, paddingVertical:9, alignItems:'center' },
    result: { fontSize:12, color:Colors.muted, marginBottom:8, textAlign:'center' },
  });

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView style={aStyles.overlay} behavior={Platform.OS==='ios'?'padding':undefined}>
        <ScrollView style={aStyles.box}>
          <View style={{ flexDirection:'row', alignItems:'center', justifyContent:'space-between' }}>
            <Text style={aStyles.title}>⚙️ Admin Panel</Text>
            <View style={{ backgroundColor:'#e0dae8', borderRadius:12, paddingHorizontal:8, paddingVertical:2 }}>
              <Text style={{ fontSize:11, color:Colors.purple, fontWeight:'700' }}>ADMIN</Text>
            </View>
          </View>

          <Text style={aStyles.section}>🗄️ Supabase</Text>
          <Text style={aStyles.label}>Project URL</Text>
          <TextInput style={aStyles.input} value={form.sbUrl} onChangeText={v=>patch('sbUrl',v)} placeholder="https://xxxx.supabase.co" placeholderTextColor={Colors.muted} autoCapitalize="none" />
          <Text style={aStyles.label}>Anon Key</Text>
          <TextInput style={aStyles.input} value={form.sbKey} onChangeText={v=>patch('sbKey',v)} placeholder="eyJhbGci..." placeholderTextColor={Colors.muted} secureTextEntry />
          <TouchableOpacity style={[aStyles.btn, { backgroundColor:Colors.accent, marginBottom:8 }]} onPress={testSB} disabled={testing}>
            <Text style={{ color:'#fff', fontWeight:'600', fontSize:13 }}>🔌 Test Connection</Text>
          </TouchableOpacity>
          {testResult ? <Text style={aStyles.result}>{testResult}</Text> : null}

          <Text style={aStyles.section}>📡 Twilio SMS</Text>
          <View style={aStyles.row}>
            <View style={{ flex:1 }}><Text style={aStyles.label}>Account SID</Text><TextInput style={aStyles.input} value={form.twSid} onChangeText={v=>patch('twSid',v)} placeholder="ACxxxxx" placeholderTextColor={Colors.muted} /></View>
            <View style={{ flex:1 }}><Text style={aStyles.label}>Auth Token</Text><TextInput style={aStyles.input} value={form.twToken} onChangeText={v=>patch('twToken',v)} secureTextEntry placeholderTextColor={Colors.muted} /></View>
          </View>
          <Text style={aStyles.label}>From Number</Text>
          <TextInput style={aStyles.input} value={form.twFrom} onChangeText={v=>patch('twFrom',v)} placeholder="+15550001234" placeholderTextColor={Colors.muted} keyboardType="phone-pad" />

          <Text style={aStyles.section}>📧 SendGrid Email</Text>
          <Text style={aStyles.label}>API Key</Text>
          <TextInput style={aStyles.input} value={form.sgKey} onChangeText={v=>patch('sgKey',v)} placeholder="SG.xxxx" placeholderTextColor={Colors.muted} secureTextEntry />
          <View style={aStyles.row}>
            <View style={{ flex:1 }}><Text style={aStyles.label}>From Email</Text><TextInput style={aStyles.input} value={form.sgFrom} onChangeText={v=>patch('sgFrom',v)} placeholder="planner@domain.com" placeholderTextColor={Colors.muted} autoCapitalize="none" /></View>
            <View style={{ flex:1 }}><Text style={aStyles.label}>From Name</Text><TextInput style={aStyles.input} value={form.sgName} onChangeText={v=>patch('sgName',v)} placeholder="Vacation Planner" placeholderTextColor={Colors.muted} /></View>
          </View>

          <View style={{ backgroundColor:'#f0ece6', borderRadius:8, padding:8, marginBottom:12 }}>
            <Text style={{ fontSize:12, color:Colors.accent2 }}>ℹ️ SendGrid is used for trip alerts AND account verification emails on sign-up.</Text>
          </View>

          <View style={[aStyles.row, { marginBottom: 24 }]}>
            <TouchableOpacity style={[aStyles.btn, { borderWidth:1, borderColor:Colors.border }]} onPress={onClose}><Text style={{ fontSize:13 }}>Cancel</Text></TouchableOpacity>
            <TouchableOpacity style={[aStyles.btn, { backgroundColor:Colors.red }]} onPress={clear}><Text style={{ color:'#fff', fontSize:13, fontWeight:'600' }}>🗑 Clear</Text></TouchableOpacity>
            <TouchableOpacity style={[aStyles.btn, { backgroundColor:Colors.green }]} onPress={save}><Text style={{ color:'#fff', fontSize:13, fontWeight:'600' }}>💾 Save</Text></TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ── Shared field component ────────────────────────────────────
function FieldInput({ label, inputStyle, ...rest }: any) {
  return (
    <View style={{ marginBottom: 8 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={[styles.input, inputStyle]} placeholderTextColor={Colors.muted} autoCapitalize="none" {...rest} />
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16 },
  card: { backgroundColor: Colors.card, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: Colors.border },
  sectionTitle: { fontSize: 13, fontWeight: '600', color: Colors.text, marginBottom: 10 },
  twilioCard: { backgroundColor: '#f5eef0', borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: Colors.mist },
  twilioLogo: { fontSize: 16, fontWeight: '800', color: Colors.purple, letterSpacing: 1 },
  twilioNote: { fontSize: 12, color: Colors.muted, lineHeight: 18 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  label: { fontSize: 11, color: Colors.muted, fontWeight: '600', marginBottom: 3 },
  input: { backgroundColor: Colors.card2, borderWidth: 1, borderColor: Colors.border, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7, fontSize: 13, color: Colors.text },
  btn: { backgroundColor: Colors.accent, borderRadius: 8, paddingVertical: 9, paddingHorizontal: 14, alignItems: 'center' },
  btnTwilio: { backgroundColor: Colors.purple },
  btnTxt: { color: '#fff', fontWeight: '600', fontSize: 13 },
  logRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: Colors.border },
  logTime: { fontSize: 11, color: Colors.muted, width: 60 },
  logBadge: { borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 },
  logTo: { flex: 1, fontSize: 11, color: Colors.muted },
});

export { AdminModal };