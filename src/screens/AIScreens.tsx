/**
 * All AI-powered screens share the same pattern:
 * a prompt builder + AIResultCard. Exported individually.
 */
import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Linking, Alert,
  TextInput,
} from 'react-native';
import { Colors } from '../types';
import { useAppStore } from '../store/useAppStore';
import { callClaude } from '../services';
import { AppHeader } from '../components/AppHeader';

// ─── Shared hook ─────────────────────────────────────────────
function useTripCtx() {
  const trip = useAppStore((s) => s.tripData);
  return `Destination: ${trip.dest || '(not set)'}\nDeparture: ${trip.depart || 'TBD'}\nReturn: ${trip.ret || 'TBD'}\nMembers: ${trip.members.join(', ') || 'none'}\nNotes: ${trip.notes || 'none'}`;
}

// ─── Shared components ────────────────────────────────────────
function AICard({ result }: { result: string }) {
  return (
    <View style={s.aiCard}>
      <Text style={s.aiHeader}>🤖 AI Recommendation</Text>
      <Text style={s.aiText}>{result}</Text>
    </View>
  );
}

function ActionBtn({ label, onPress, loading }: { label: string; onPress: () => void; loading: boolean }) {
  return (
    <TouchableOpacity style={[s.btn, loading && s.btnDim]} onPress={onPress} disabled={loading}>
      <Text style={s.btnTxt}>{loading ? 'Generating…' : label}</Text>
    </TouchableOpacity>
  );
}

// ─── Hotels ──────────────────────────────────────────────────
export function HotelsScreen() {
  const ctx  = useTripCtx();
  const trip = useAppStore((s) => s.tripData);
  const [result, setResult]   = useState('');
  const [loading, setLoading] = useState(false);

  const LINKS = [
    { icon: '🏨', name: 'Booking.com', url: `https://www.booking.com/search.html?ss=${encodeURIComponent(trip.dest)}` },
    { icon: '🏠', name: 'Airbnb',      url: `https://www.airbnb.com/s/${encodeURIComponent(trip.dest)}/homes` },
    { icon: '✈️', name: 'Google Flights', url: `https://www.google.com/flights?q=flights+to+${encodeURIComponent(trip.dest)}` },
    { icon: '💰', name: 'Expedia',     url: `https://www.expedia.com/Hotel-Search?destination=${encodeURIComponent(trip.dest)}` },
    { icon: '🎡', name: 'Viator',      url: `https://www.viator.com/searchResults/all?text=${encodeURIComponent(trip.dest)}` },
    { icon: '🎭', name: 'GetYourGuide',url: `https://www.getyourguide.com/s/?q=${encodeURIComponent(trip.dest)}` },
  ];

  async function getHotels() {
    setLoading(true);
    try { setResult(await callClaude(`Travel expert.\nTrip:\n${ctx}\n\nRecommend 5 hotels: name, stars, neighborhood, price/night (USD) during travel dates, total trip cost estimate, group suitability, booking tip. Note seasonal pricing.`)); }
    catch (e: any) { Alert.alert('Error', e.message); }
    finally { setLoading(false); }
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <AppHeader title="Hotels & Flights" />
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.card}>
          {LINKS.map((l) => (
            <TouchableOpacity key={l.name} style={s.linkBtn} onPress={() => Linking.openURL(l.url)}>
              <Text style={{ fontSize: 16 }}>{l.icon}</Text>
              <Text style={s.linkName}>{l.name}</Text>
              <Text style={{ color: Colors.muted, marginLeft: 'auto' as any }}>↗</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
          <ActionBtn label="🤖 Hotels with Prices" onPress={getHotels} loading={loading} />
          <ActionBtn label="✈️ Flight Tips" loading={false}
            onPress={async () => { setLoading(true); try { setResult(await callClaude(`Travel expert.\nTrip:\n${ctx}\n\nFlight tips: airlines, prices, booking window, baggage, seat advice.`)); } catch(e:any){Alert.alert('Error',e.message);} finally { setLoading(false); } }} />
        </View>
        {result ? <AICard result={result} /> : null}
      </ScrollView>
    </View>
  );
}

// ─── Places ──────────────────────────────────────────────────
export function PlacesScreen() {
  const ctx  = useTripCtx();
  const trip = useAppStore((s) => s.tripData);
  const [result, setResult]   = useState('');
  const [loading, setLoading] = useState(false);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <AppHeader title="Top Places" />
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.card}><Text style={s.hint}>AI picks the top 10 spots tailored to your destination and group.</Text></View>
        <ActionBtn label="🤖 Top 10 for My Group" loading={loading} onPress={async () => {
          setLoading(true);
          try { setResult(await callClaude(`Travel expert.\nTrip:\n${ctx}\n\nTop 10 places in ${trip.dest || 'destination'}. Each: name, why great, best time, entry cost, group suitability.`)); }
          catch (e: any) { Alert.alert('Error', e.message); }
          finally { setLoading(false); }
        }} />
        {result ? <AICard result={result} /> : null}
      </ScrollView>
    </View>
  );
}

// ─── Food ─────────────────────────────────────────────────────
export function FoodScreen() {
  const ctx  = useTripCtx();
  const [result, setResult]   = useState('');
  const [loading, setLoading] = useState(false);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <AppHeader title="Food & Dining" />
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.card}><Text style={s.hint}>Restaurants and local dishes tailored to your group.</Text></View>
        <ActionBtn label="🤖 Food Recommendations" loading={loading} onPress={async () => {
          setLoading(true);
          try { setResult(await callClaude(`Food & travel expert.\nTrip:\n${ctx}\n\n1) Top 5 local dishes 2) Top 5 restaurants with price/person 3) Food safety tips 4) Dietary notes.`)); }
          catch (e: any) { Alert.alert('Error', e.message); }
          finally { setLoading(false); }
        }} />
        {result ? <AICard result={result} /> : null}
      </ScrollView>
    </View>
  );
}

// ─── Packing ──────────────────────────────────────────────────
export function PackingScreen() {
  const ctx  = useTripCtx();
  const [items, setItems]     = useState<Record<string, { label: string; checked: boolean }[]>>({});
  const [loading, setLoading] = useState(false);

  async function getPacking() {
    setLoading(true);
    try {
      const raw = await callClaude(`Packing expert.\nTrip:\n${ctx}\n\nReturn ONLY a JSON object: keys=categories, values=string arrays. No markdown.`);
      const parsed: Record<string, string[]> = JSON.parse(raw.replace(/```json|```/g, '').trim());
      setItems(
        Object.fromEntries(
          Object.entries(parsed).map(([cat, arr]) => [cat, arr.map((l) => ({ label: l, checked: false }))])
        )
      );
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setLoading(false); }
  }

  function toggle(cat: string, idx: number) {
    setItems((prev) => ({
      ...prev,
      [cat]: prev[cat].map((it, i) => i === idx ? { ...it, checked: !it.checked } : it),
    }));
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <AppHeader title="Packing List" />
      <ScrollView contentContainerStyle={s.scroll}>
        <ActionBtn label="🤖 AI Packing List" loading={loading} onPress={getPacking} />
        {Object.entries(items).map(([cat, arr]) => (
          <View key={cat} style={[s.card, { marginTop: 10 }]}>
            <Text style={s.catLabel}>{cat}</Text>
            {arr.map((it, i) => (
              <TouchableOpacity key={i} style={s.checkRow} onPress={() => toggle(cat, i)}>
                <View style={[s.checkbox, it.checked && s.checkboxOn]}>
                  {it.checked && <Text style={{ color: '#fff', fontSize: 10 }}>✓</Text>}
                </View>
                <Text style={[s.checkLabel, it.checked && s.checkLabelDone]}>{it.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

// ─── Travel Info ──────────────────────────────────────────────
export function TravelInfoScreen() {
  const ctx  = useTripCtx();
  const [result, setResult]   = useState('');
  const [loading, setLoading] = useState(false);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <AppHeader title="Travel Info" />
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.card}><Text style={s.hint}>Visa, health requirements, advisories, local laws.</Text></View>
        <ActionBtn label="🤖 Get Travel Info" loading={loading} onPress={async () => {
          setLoading(true);
          try { setResult(await callClaude(`Travel expert.\nTrip:\n${ctx}\n\n1) Visa 2) Passport validity 3) Health requirements 4) Advisories 5) Local laws 6) Currency 7) Emergency numbers.`)); }
          catch (e: any) { Alert.alert('Error', e.message); }
          finally { setLoading(false); }
        }} />
        {result ? <AICard result={result} /> : null}
      </ScrollView>
    </View>
  );
}

// ─── Weather ──────────────────────────────────────────────────
export function WeatherScreen() {
  const ctx  = useTripCtx();
  const [result, setResult]   = useState('');
  const [loading, setLoading] = useState(false);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <AppHeader title="Weather & Alerts" />
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.card}><Text style={s.hint}>Forecast, seasonal risks, clothing recommendations.</Text></View>
        <ActionBtn label="🤖 Get Forecast" loading={loading} onPress={async () => {
          setLoading(true);
          try { setResult(await callClaude(`Weather expert.\nTrip:\n${ctx}\n\n1) Typical weather 2) Temp ranges 3) Seasonal risks 4) Clothing 5) Best outdoor times 6) Alerts. Use emojis.`)); }
          catch (e: any) { Alert.alert('Error', e.message); }
          finally { setLoading(false); }
        }} />
        {result ? <AICard result={result} /> : null}
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────
const s = StyleSheet.create({
  scroll: { padding: 16 },
  card: { backgroundColor: Colors.card, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: Colors.border },
  hint: { fontSize: 13, color: Colors.muted },
  aiCard: { backgroundColor: '#f0ece4', borderRadius: 14, padding: 14, marginTop: 10, borderWidth: 1, borderColor: Colors.sage },
  aiHeader: { fontSize: 13, fontWeight: '600', color: Colors.accent2, marginBottom: 8 },
  aiText: { fontSize: 13, color: Colors.text, lineHeight: 21 },
  btn: { flex: 1, backgroundColor: Colors.accent, borderRadius: 8, paddingVertical: 10, alignItems: 'center', marginBottom: 4 },
  btnDim: { opacity: 0.6 },
  btnTxt: { color: '#fff', fontWeight: '600', fontSize: 13 },
  linkBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: Colors.border },
  linkName: { fontSize: 13, fontWeight: '600', color: Colors.text },
  catLabel: { fontSize: 12, fontWeight: '700', color: Colors.accent2, marginBottom: 8 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: Colors.border },
  checkbox: { width: 18, height: 18, borderRadius: 4, borderWidth: 1.5, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  checkboxOn: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  checkLabel: { fontSize: 13, color: Colors.text, flex: 1 },
  checkLabelDone: { textDecorationLine: 'line-through', color: Colors.muted },
});
