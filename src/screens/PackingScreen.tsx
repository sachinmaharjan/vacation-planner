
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