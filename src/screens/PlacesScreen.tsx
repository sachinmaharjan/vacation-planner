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