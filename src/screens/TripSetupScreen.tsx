// ════════════════════════════════════════════════════════════
// TripSetupScreen.tsx
// ════════════════════════════════════════════════════════════
import React, { useMemo } from 'react';
import {
  View, Text, TextInput, ScrollView,
  TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { Colors } from '../types';
import { useAppStore } from '../store/useAppStore';
import { sbQuery } from '../services';
import { AppHeader } from '../components/AppHeader';

export default function TripSetupScreen() {
  const trip        = useAppStore((s) => s.tripData);
  const setTrip     = useAppStore((s) => s.setTripData);
  const reminders   = useAppStore((s) => s.reminders);
  const user        = useAppStore((s) => s.currentUser)!;
  const adminCreds  = useAppStore((s) => s.adminCreds);
  const currentTripId     = useAppStore((s) => s.currentTripId);
  const setCurrentTripId  = useAppStore((s) => s.setCurrentTripId);

  // Countdown
  const { daysText, subText, pct } = useMemo(() => {
    if (!trip.depart) return { daysText: '--', subText: '', pct: 0 };
    const today = new Date(); today.setHours(0,0,0,0);
    const dep   = new Date(trip.depart);
    const diff  = Math.round((dep.getTime() - today.getTime()) / 864e5);
    if (diff > 0) return { daysText: `${diff} days`, subText: 'until departure', pct: 0 };
    if (diff === 0) return { daysText: 'Today! 🎉', subText: 'Bon voyage!', pct: 100 };
    if (trip.ret) {
      const ret  = new Date(trip.ret);
      const left = Math.round((ret.getTime() - today.getTime()) / 864e5);
      const tot  = ret.getTime() - dep.getTime();
      const el   = today.getTime() - dep.getTime();
      const p    = Math.max(0, Math.min(100, Math.round(el / tot * 100)));
      if (left >= 0) return { daysText: `${left} days`, subText: 'remaining', pct: p };
      return { daysText: 'Done ✓', subText: 'Trip ended', pct: 100 };
    }
    return { daysText: '--', subText: '', pct: 0 };
  }, [trip.depart, trip.ret]);

  function addMember() {
    Alert.prompt?.('Add Member', 'Name, age, type (e.g. Alice, 35, adult)', (val) => {
      if (val?.trim()) setTrip({ members: [...trip.members, val.trim()] });
    });
  }

  async function save() {
    if (!trip.tripname && !trip.dest) { Alert.alert('Add a trip name or destination first.'); return; }
    const payload = {
      user_id: user.id, tripname: trip.tripname, dest: trip.dest,
      depart: trip.depart || null, ret: trip.ret || null,
      members: JSON.stringify(trip.members), notes: trip.notes,
      email: trip.email, phone: trip.phone, updated_at: new Date().toISOString(),
    };
    try {
      if (currentTripId) {
        await sbQuery(adminCreds, 'trips', 'PATCH', payload, `?id=eq.${currentTripId}`);
      } else {
        const res = await sbQuery<any[]>(adminCreds, 'trips', 'POST', { ...payload, created_at: new Date().toISOString() });
        if (res?.[0]) setCurrentTripId(res[0].id);
      }
      Alert.alert('✅ Trip saved!');
    } catch (e: any) { Alert.alert('Save failed', e.message); }
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <AppHeader title="Trip Setup" onSave={save} />
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Main fields */}
        <Card>
          <Row>
            <LabeledInput label="Trip Name" value={trip.tripname}
              onChangeText={(v) => setTrip({ tripname: v })} placeholder="Summer Europe Trip" />
            <LabeledInput label="Destination" value={trip.dest}
              onChangeText={(v) => setTrip({ dest: v })} placeholder="Paris, France" />
          </Row>
          <Row style={{ marginTop: 10 }}>
            <LabeledInput label="Departure" value={trip.depart}
              onChangeText={(v) => setTrip({ depart: v })} placeholder="YYYY-MM-DD" keyboardType="numbers-and-punctuation" />
            <LabeledInput label="Return" value={trip.ret}
              onChangeText={(v) => setTrip({ ret: v })} placeholder="YYYY-MM-DD" keyboardType="numbers-and-punctuation" />
          </Row>
          <Row style={{ marginTop: 10 }}>
            <LabeledInput label="Contact Email" value={trip.email}
              onChangeText={(v) => setTrip({ email: v })} placeholder="you@email.com" keyboardType="email-address" />
            <LabeledInput label="Contact Phone" value={trip.phone}
              onChangeText={(v) => setTrip({ phone: v })} placeholder="+15550001234" keyboardType="phone-pad" />
          </Row>
        </Card>

        {/* Countdown */}
        {trip.depart ? (
          <Card style={styles.countdown}>
            <Text style={styles.cdSub}>Trip countdown</Text>
            <Text style={styles.cdVal}>{daysText}</Text>
            <Text style={styles.cdSub}>{subText}</Text>
            <View style={styles.progressBg}>
              <View style={[styles.progressFill, { width: `${pct}%` as any }]} />
            </View>
          </Card>
        ) : null}

        {/* Members */}
        <Card>
          <Text style={styles.sectionLabel}>Travel Members</Text>
          <View style={styles.memberWrap}>
            {trip.members.map((m, i) => (
              <View key={i} style={styles.chip}>
                <Text style={styles.chipText}>👤 {m}</Text>
                <TouchableOpacity onPress={() => setTrip({ members: trip.members.filter((_, j) => j !== i) })}>
                  <Text style={styles.chipX}>×</Text>
                </TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity style={styles.addChip} onPress={addMember}>
              <Text style={{ color: Colors.accent, fontWeight: '600' }}>+ Add</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Notes */}
        <Card>
          <Text style={styles.sectionLabel}>Notes / Preferences</Text>
          <TextInput style={[styles.input, { height: 80 }]} value={trip.notes}
            onChangeText={(v) => setTrip({ notes: v })} multiline
            placeholder="Budget, dietary needs, travel style..." placeholderTextColor={Colors.muted} />
        </Card>

      </ScrollView>
    </View>
  );
}

