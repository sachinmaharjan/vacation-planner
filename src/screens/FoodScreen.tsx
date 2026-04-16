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