import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { UserProfile, TripData, Reminder, AdminCreds, SendLogEntry } from '../types';

let ext = {};
try {
  const Constants = require('expo-constants').default;
  ext = Constants.expoConfig?.extra ?? {};
} catch (e) {
  // Constants not available in web or during build
  ext = {};
}

// ─── Default values ──────────────────────────────────────────
const defaultTrip: TripData = {
  dest: '', tripname: '', depart: '', ret: '',
  members: [], notes: '', email: '', phone: '',
};
    
// ─── Store shape ─────────────────────────────────────────────
interface AppState {
  // Auth
  currentUser: UserProfile | null;
  setCurrentUser: (u: UserProfile | null) => void;

  // Trip
  tripData: TripData;
  setTripData: (t: Partial<TripData>) => void;
  resetTrip: () => void;
  currentTripId: string | null;
  setCurrentTripId: (id: string | null) => void;

  // Reminders
  reminders: Reminder[];
  setReminders: (r: Reminder[]) => void;
  addReminder: (r: Reminder) => void;
  updateReminder: (id: string, patch: Partial<Reminder>) => void;
  removeReminder: (id: string) => void;

  // Admin credentials (persisted)
  adminCreds: AdminCreds;
  setAdminCreds: (c: AdminCreds) => void;
  clearAdminCreds: () => void;

  // Send log
  sendLog: SendLogEntry[];
  addLogEntry: (e: SendLogEntry) => void;
  clearLog: () => void;
}

const defaultCreds: AdminCreds = {
  sbUrl: '', sbKey: '', twSid: '', twToken: '',
  twFrom: '', sgKey: '', sgFrom: '', sgName: '',
};

// Test user for development
const testUser: UserProfile = {
  id: 'test-user-123',
  email: 'test@example.com',
  phone: '+1234567890',
  name: 'Test User',
  role: 'user',
  prefs: { alerts: [14, 7, 5, 2, 1] },
};

// ─── Store ───────────────────────────────────────────────────
export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Auth
      currentUser: testUser, // Start with test user for development
      setCurrentUser: (u) => set({ currentUser: u }),

      // Trip
      tripData: defaultTrip,
      setTripData: (t) => set((s) => ({ tripData: { ...s.tripData, ...t } })),
      resetTrip: () => set({ tripData: defaultTrip, reminders: [], currentTripId: null }),
      currentTripId: null,
      setCurrentTripId: (id) => set({ currentTripId: id }),

      // Reminders
      reminders: [],
      setReminders: (r) => set({ reminders: r }),
      addReminder: (r) => set((s) => ({ reminders: [...s.reminders, r] })),
      updateReminder: (id, patch) =>
        set((s) => ({
          reminders: s.reminders.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        })),
      removeReminder: (id) =>
        set((s) => ({ reminders: s.reminders.filter((r) => r.id !== id) })),

      // Admin creds
      adminCreds: defaultCreds,
      setAdminCreds: (c) => set({ adminCreds: c }),
      clearAdminCreds: () => set({ adminCreds: defaultCreds }),

      // Log
      sendLog: [],
      addLogEntry: (e) => set((s) => ({ sendLog: [e, ...s.sendLog].slice(0, 50) })),
      clearLog: () => set({ sendLog: [] }),
    }),
    {
      name: 'vacation-planner-store',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist these keys across app restarts
      partialize: (s) => ({
        currentUser: s.currentUser,
        adminCreds: s.adminCreds,
      }),
    }
  )
);