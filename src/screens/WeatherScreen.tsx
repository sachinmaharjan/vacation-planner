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