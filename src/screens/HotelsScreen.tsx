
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

export default HotelsScreen;