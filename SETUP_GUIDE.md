# AI Vacation Planner — React Native Setup Guide

## Prerequisites
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- iOS: Xcode 15+ (Mac only) OR Expo Go app on your phone
- Android: Android Studio OR Expo Go app on your phone

---

## 1. Create the project

```bash
npx create-expo-app vacation-planner --template blank-typescript
cd vacation-planner
```

---

## 2. Install all dependencies

```bash
# Core navigation
npx expo install \
  @react-navigation/native \
  @react-navigation/native-stack \
  @react-navigation/bottom-tabs \
  react-native-screens \
  react-native-safe-area-context \
  react-native-gesture-handler \
  react-native-reanimated

# State + storage
npx expo install \
  @react-native-async-storage/async-storage \
  zustand

# Babel path alias plugin
npm install --save-dev babel-plugin-module-resolver
```

---

## 3. Copy project files

Replace / create the following files from the artifacts:

```
vacation-planner/
├── App.tsx                              ← from AppHeader + App artifact
├── tsconfig.json                        ← from tsconfig artifact
├── app.json                             ← from tsconfig artifact
├── babel.config.js                      ← from tsconfig artifact
├── package.json                         ← from package.json artifact
└── src/
    ├── types/index.ts                   ← types artifact
    ├── store/useAppStore.ts             ← store artifact
    ├── services/index.ts                ← services artifact
    ├── navigation/AppNavigator.tsx      ← navigation artifact
    ├── components/AppHeader.tsx         ← AppHeader + App artifact
    └── screens/
        ├── AuthScreen.tsx               ← auth screen artifact
        ├── VerifyScreen.tsx             ← verify + setup artifact (top half)
        ├── SetupScreen.tsx              ← verify + setup artifact (bottom half)
        ├── TripSetupScreen.tsx          ← trip + reminders artifact (top half)
        ├── RemindersScreen.tsx          ← trip + reminders artifact (bottom half)
        ├── HotelsScreen.tsx             ← AI screens artifact
        ├── PlacesScreen.tsx             ← AI screens artifact
        ├── FoodScreen.tsx               ← AI screens artifact
        ├── PackingScreen.tsx            ← AI screens artifact
        ├── TravelInfoScreen.tsx         ← AI screens artifact
        ├── WeatherScreen.tsx            ← AI screens artifact
        ├── NotificationsScreen.tsx      ← notifications + admin artifact
        └── AdminModal.tsx               ← notifications + admin artifact
```

> **Note:** The AI screens artifact exports multiple components from one file.
> Split them into individual files by cut-and-pasting each `export function` block.

---

## 4. Add gesture handler to App.tsx root

React Navigation requires `GestureHandlerRootView` at the very top:

```tsx
// App.tsx
import 'react-native-gesture-handler';          // ← must be FIRST import
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <StatusBar style="dark" />
        <AppNavigator />
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
```

---

## 5. Supabase — create tables

Go to your Supabase project → **SQL Editor** → run:

```sql
create table users (
  id        uuid default gen_random_uuid() primary key,
  email     text unique not null,
  name      text,
  pass_hash text,
  role      text default 'user',
  phone     text,
  prefs     jsonb,
  created_at timestamptz default now()
);

create table pending_verifications (
  email      text primary key,
  name       text,
  pass_hash  text,
  code       text,
  created_at timestamptz default now()
);

create table trips (
  id         uuid default gen_random_uuid() primary key,
  user_id    uuid references users(id),
  tripname   text,
  dest       text,
  depart     date,
  ret        date,
  members    text,
  notes      text,
  email      text,
  phone      text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table reminders (
  id         uuid default gen_random_uuid() primary key,
  trip_id    uuid references trips(id),
  user_id    uuid,
  title      text,
  priority   text,
  email      text,
  phone      text,
  alerts     text,
  "alertDays" text,
  done       boolean default false,
  created_at timestamptz default now()
);
```

---

## 6. Run the app

```bash
npx expo start
```

- Press `i` → iOS Simulator
- Press `a` → Android Emulator
- Scan QR code → Expo Go on your physical device

---

## 7. First-time Admin setup (in the app)

1. Open the app → tap **Create Account**
2. SendGrid must be configured first — but for the **very first admin**,
   temporarily set `adminCreds` directly in `useAppStore.ts` defaults,
   or configure via Expo's `Constants.expoConfig.extra` environment variables:

```js
// app.json → add under "expo":
"extra": {
  "sbUrl":    "https://xxxx.supabase.co",
  "sbKey":    "your-anon-key",
  "sgKey":    "SG.your-sendgrid-key",
  "sgFrom":   "planner@yourdomain.com",
  "sgName":   "Vacation Planner"
}
```

Then read in `useAppStore.ts`:
```ts
import Constants from 'expo-constants';
const ext = Constants.expoConfig?.extra ?? {};
// Use ext.sbUrl, ext.sbKey etc. as default adminCreds
```

3. Once logged in as the first user (auto-promoted to admin), tap **⚙️ Admin** in Notifications → save all credentials there permanently.

---

## 8. Environment variable approach (production)

For production, use `expo-constants` + EAS Secrets instead of storing
credentials in AsyncStorage:

```bash
npm install expo-constants
eas secret:create --scope project --name SB_URL --value "https://xxxx.supabase.co"
eas secret:create --scope project --name SG_KEY --value "SG.xxx"
```

---

## Common issues

| Error | Fix |
|---|---|
| `Unable to resolve @react-navigation/native` | Run `npx expo install` again |
| `RNGestureHandlerModule not found` | Add `import 'react-native-gesture-handler'` as first line in App.tsx |
| `AsyncStorage has been extracted` | Already using `@react-native-async-storage/async-storage` ✓ |
| Supabase 401 | Check anon key — use `anon/public`, not `service_role` |
| SendGrid 403 | Verify sender identity in SendGrid dashboard |
| Twilio 21211 | Phone number must be in E.164 format: `+15550001234` |