// ─── Palette ────────────────────────────────────────────────
export const Colors = {
  sage:    '#bbceb2',
  sage2:   '#a6b896',
  warm:    '#d8cfc7',
  blush:   '#e1bebe',
  mist:    '#bdb5b9',
  bg:      '#f7f5f2',
  card:    '#ffffff',
  card2:   '#f2efe9',
  border:  '#d8cfc7',
  text:    '#3d3830',
  muted:   '#7a7068',
  accent:  '#7a9970',
  accent2: '#6b8a62',
  red:     '#b85a5a',
  green:   '#6b8a62',
  yellow:  '#9a7a4a',
  purple:  '#7a5ab8',
} as const;

// ─── Domain types ────────────────────────────────────────────
export interface AlertDate {
  daysBefore: number;
  date: string;       // ISO yyyy-mm-dd
  sent: boolean;
}

export interface Reminder {
  id: string;
  title: string;
  priority: 'high' | 'med' | 'low';
  email: string;
  phone: string;
  customDate: string;
  alertDays: number[];
  alerts: AlertDate[];
  done: boolean;
}

export interface TripData {
  dest: string;
  tripname: string;
  depart: string;
  ret: string;
  members: string[];
  notes: string;
  email: string;
  phone: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  phone: string;
  prefs: { alerts: number[] };
}

export interface AdminCreds {
  sbUrl: string;
  sbKey: string;
  twSid: string;
  twToken: string;
  twFrom: string;
  sgKey: string;
  sgFrom: string;
  sgName: string;
}

export interface SavedTrip {
  id: string;
  tripname: string;
  dest: string;
  depart: string | null;
  ret: string | null;
  members: string;   // JSON string in DB
  notes: string;
  email: string;
  phone: string;
  user_id: string;
  updated_at: string;
  source?: 'db' | 'local';
}

export interface SendLogEntry {
  time: string;
  type: 'SMS' | 'Email';
  to: string;
  msg: string;
  status: 'ok' | 'fail';
  err: string;
}

// ─── Navigation ──────────────────────────────────────────────
export type RootStackParamList = {
  Auth:   undefined;
  Verify: { email: string; name: string };
  Setup:  undefined;
  App:    undefined;
};

export type AppTabParamList = {
  TripSetup:     undefined;
  Reminders:     undefined;
  Hotels:        undefined;
  Places:        undefined;
  Food:          undefined;
  Packing:       undefined;
  TravelInfo:    undefined;
  Weather:       undefined;
  Notifications: undefined;
};