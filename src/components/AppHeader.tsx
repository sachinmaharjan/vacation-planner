// ════════════════════════════════════════════════════════════
// src/components/AppHeader.tsx
// ════════════════════════════════════════════════════════════
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Colors } from '../types';
import { useAppStore } from '../store/useAppStore';

interface Props {
  title: string;
  onSave?: () => void;
  rightAction?: { label: string; onPress: () => void };
}

export function AppHeader({ title, onSave, rightAction }: Props) {
  const user      = useAppStore((s) => s.currentUser)!;
  const setUser   = useAppStore((s) => s.setCurrentUser);
  const resetTrip = useAppStore((s) => s.resetTrip);
  const trip      = useAppStore((s) => s.tripData);
  const adminCreds = useAppStore((s) => s.adminCreds);

  const dbReady = !!(adminCreds.sbUrl && adminCreds.sbKey);

  function logout() {
    Alert.alert('Sign Out', 'Are you sure?', [
      { text: 'Cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => { setUser(null); resetTrip(); } },
    ]);
  }

  return (
    <View style={styles.header}>
      <View style={styles.left}>
        <Text style={{ fontSize: 22 }}>✈️</Text>
        <View>
          <Text style={styles.title}>Vacation Planner</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={[styles.dbDot, { backgroundColor: dbReady ? Colors.green : Colors.yellow }]} />
            <Text style={styles.sub}>{trip.tripname || trip.dest || 'No trip loaded'}</Text>
          </View>
        </View>
      </View>

      <View style={styles.right}>
        {/* Right action (Admin btn, Save btn etc.) */}
        {rightAction && (
          <TouchableOpacity style={styles.outlineBtn} onPress={rightAction.onPress}>
            <Text style={styles.outlineBtnTxt}>{rightAction.label}</Text>
          </TouchableOpacity>
        )}
        {onSave && (
          <TouchableOpacity style={styles.saveBtn} onPress={onSave}>
            <Text style={styles.saveBtnTxt}>💾 Save</Text>
          </TouchableOpacity>
        )}
        {/* Avatar / logout */}
        <TouchableOpacity style={styles.avatar} onPress={logout}>
          <Text style={styles.avatarTxt}>{(user.name || user.email)[0].toUpperCase()}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12, paddingTop: 52,
    backgroundColor: Colors.sage,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontSize: 15, fontWeight: '700', color: Colors.text },
  sub: { fontSize: 11, color: Colors.muted },
  dbDot: { width: 6, height: 6, borderRadius: 3 },
  right: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  outlineBtn: { borderWidth: 1, borderColor: Colors.border, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  outlineBtnTxt: { fontSize: 12, color: Colors.text, fontWeight: '600' },
  saveBtn: { backgroundColor: Colors.green, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  saveBtnTxt: { fontSize: 12, color: '#fff', fontWeight: '600' },
  avatar: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.mist, alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { fontSize: 12, fontWeight: '700', color: Colors.text },
});



