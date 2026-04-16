// ════════════════════════════════════════════════════════════
// NotificationsScreen.tsx
// ════════════════════════════════════════════════════════════
import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, StyleSheet, Alert,
} from 'react-native';
import { Colors } from '../types';
import { useAppStore } from '../store/useAppStore';
import { sendSMS, sendEmail, emailHtml } from '../services';
import { AppHeader } from '../components/AppHeader';
import AdminModal from './AdminModal';

export default function NotificationsScreen() {
  const adminCreds = useAppStore((s) => s.adminCreds);
  const trip       = useAppStore((s) => s.tripData);
  const reminders  = useAppStore((s) => s.reminders);
  const setReminders = useAppStore((s) => s.setReminders);
  const sendLog    = useAppStore((s) => s.sendLog);
  const addLog     = useAppStore((s) => s.addLogEntry);
  const clearLog   = useAppStore((s) => s.clearLog);
  const user       = useAppStore((s) => s.currentUser)!;

  const [testPhone, setTestPhone]   = useState('');
  const [testEmail, setTestEmail]   = useState('');
  const [testMsg, setTestMsg]       = useState('🌍 Test from AI Vacation Planner!');
  const [adminVisible, setAdminVisible] = useState(false);

  const hasSMS   = !!(adminCreds.twSid && adminCreds.twToken && adminCreds.twFrom);
  const hasEmail = !!(adminCreds.sgKey && adminCreds.sgFrom);
  const statusColor = hasSMS && hasEmail ? Colors.green : (hasSMS || hasEmail ? Colors.yellow : Colors.muted);
  const statusText  = hasSMS && hasEmail ? 'SMS + Email ready' : hasSMS ? 'SMS only' : hasEmail ? 'Email only' : 'Not configured';

  async function trySMS(to: string, body: string): Promise<boolean> {
    try { await sendSMS(adminCreds, to, body); addLog({ time: new Date().toLocaleTimeString(), type: 'SMS', to, msg: body.slice(0,50), status: 'ok', err: '' }); return true; }
    catch (e: any) { addLog({ time: new Date().toLocaleTimeString(), type: 'SMS', to, msg: body.slice(0,50), status: 'fail', err: e.message }); return false; }
  }

  async function tryEmail(to: string, subj: string, html: string): Promise<boolean> {
    try { await sendEmail(adminCreds, to, subj, html); addLog({ time: new Date().toLocaleTimeString(), type: 'Email', to, msg: subj, status: 'ok', err: '' }); return true; }
    catch (e: any) { addLog({ time: new Date().toLocaleTimeString(), type: 'Email', to, msg: subj, status: 'fail', err: e.message }); return false; }
  }

  async function sendTest(type: 'sms' | 'email') {
    if (type === 'sms') {
      const to = testPhone || trip.phone;
      if (!to) { Alert.alert('Enter a phone number.'); return; }
      await trySMS(to, testMsg);
      Alert.alert('📱 SMS sent!');
    } else {
      const to = testEmail || trip.email;
      if (!to) { Alert.alert('Enter an email address.'); return; }
      await tryEmail(to, '✈️ Test Message', emailHtml('Test', testMsg));
      Alert.alert('📧 Email sent!');
    }
  }

  async function sendDueAlerts() {
    const today = new Date().toISOString().split('T')[0];
    const due: { r: typeof reminders[0]; a: typeof reminders[0]['alerts'][0] }[] = [];
    reminders.forEach((r) => { if (r.done) return; r.alerts.forEach((a) => { if (a.date <= today && !a.sent) due.push({ r, a }); }); });
    if (!due.length) { Alert.alert('No due alerts for today.'); return; }
    let sent = 0;
    for (const { r, a } of due) {
      const msg = `⏰ Reminder (${a.daysBefore}d before): ${r.title}\n📍 ${trip.dest || 'your trip'} · Departs ${trip.depart || 'soon'}`;
      const phone = r.phone || trip.phone;
      const email = r.email || trip.email;
      if (phone && await trySMS(phone, msg)) { a.sent = true; sent++; }
      if (email && await tryEmail(email, '⏰ ' + r.title, emailHtml('Trip Reminder', msg))) sent++;
    }
    setReminders([...reminders]); // trigger re-render
    Alert.alert(`✅ Sent ${sent} notification(s)`);
  }

  async function sendSummary() {
    const phone = trip.phone, email = trip.email;
    if (!phone && !email) { Alert.alert('Add contact info in Trip Setup first.'); return; }
    const msg = `✈️ TRIP SUMMARY\n📍 ${trip.dest || 'TBD'}\n📅 ${trip.depart || 'TBD'} → ${trip.ret || 'TBD'}\n👥 ${trip.members.join(', ') || 'No members'}\n🔔 ${reminders.length} reminders`;
    if (phone) await trySMS(phone, msg);
    if (email) await tryEmail(email, '✈️ Trip Summary', emailHtml('Trip Summary', msg));
    Alert.alert('✅ Summary sent!');
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <AppHeader
        title="Notifications"
        rightAction={user.role === 'admin' ? { label: '⚙️ Admin', onPress: () => setAdminVisible(true) } : undefined}
      />

      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Twilio status */}
        <View style={styles.twilioCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text style={styles.twilioLogo}>TWILIO</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <View style={[styles.dot, { backgroundColor: statusColor }]} />
              <Text style={{ fontSize: 12, color: statusColor }}>{statusText}</Text>
            </View>
          </View>
          <Text style={styles.twilioNote}>
            SMS & email credentials are managed by your admin via the ⚙️ Admin button.
            SendGrid also sends account verification emails on sign-up.
          </Text>
        </View>

        {/* Test */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>📤 Test Message</Text>
          <FieldInput label="To Phone" value={testPhone} onChangeText={setTestPhone} placeholder="+15550001234" keyboardType="phone-pad" />
          <FieldInput label="To Email" value={testEmail} onChangeText={setTestEmail} placeholder="test@email.com" keyboardType="email-address" />
          <FieldInput label="Message" value={testMsg} onChangeText={setTestMsg} multiline inputStyle={{ height: 60 }} />
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            <TouchableOpacity style={[styles.btn, styles.btnTwilio, { flex: 1 }]} onPress={() => sendTest('sms')}>
              <Text style={styles.btnTxt}>📱 Test SMS</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, { flex: 1 }]} onPress={() => sendTest('email')}>
              <Text style={styles.btnTxt}>📧 Test Email</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Bulk */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>🚨 Bulk Alerts</Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <TouchableOpacity style={[styles.btn, styles.btnTwilio]} onPress={sendDueAlerts}>
              <Text style={styles.btnTxt}>📡 Send Due</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, { backgroundColor: Colors.yellow }]} onPress={sendSummary}>
              <Text style={[styles.btnTxt, { color: '#fff' }]}>📋 Summary</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Log */}
        <View style={styles.card}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text style={styles.sectionTitle}>📜 Send Log</Text>
            <TouchableOpacity onPress={clearLog}><Text style={{ color: Colors.red, fontSize: 12 }}>Clear</Text></TouchableOpacity>
          </View>
          {!sendLog.length && <Text style={{ color: Colors.muted, fontSize: 12, textAlign: 'center', padding: 12 }}>No messages sent.</Text>}
          {sendLog.slice(0, 30).map((l, i) => (
            <View key={i} style={styles.logRow}>
              <Text style={styles.logTime}>{l.time}</Text>
              <View style={[styles.logBadge, { backgroundColor: l.type === 'SMS' ? '#ede8f0' : '#e8ede6' }]}>
                <Text style={{ fontSize: 10, color: l.type === 'SMS' ? Colors.purple : Colors.accent2 }}>{l.type}</Text>
              </View>
              <Text style={styles.logTo} numberOfLines={1}>{l.to}</Text>
              <Text style={{ fontSize: 11, color: l.status === 'ok' ? Colors.green : Colors.red }}>
                {l.status === 'ok' ? '✓' : '✗'}
              </Text>
            </View>
          ))}
        </View>

      </ScrollView>

      {/* Admin modal (admin only) */}
      <AdminModal visible={adminVisible} onClose={() => setAdminVisible(false)} />
    </View>
  );
}

export default NotificationsScreen;