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