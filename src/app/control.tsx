import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { feed, pesanError } from "@/lib/api";

export default function Control() {
  const [grams, setGrams] = useState("30");
  const [busy, setBusy] = useState(false);
  const [pesan, setPesan] = useState("");
  const [isError, setIsError] = useState(false);

  const onFeed = async () => {
    const g = parseInt(grams, 10);
    if (!g || g < 5 || g > 100) {
      setIsError(true);
      setPesan("Isi gram antara 5 dan 100.");
      return;
    }
    setBusy(true);
    setPesan("");
    try {
      const r = await feed(g);
      setIsError(false);
      setPesan(`Terkirim: ${r.grams} g (servo terbuka ${r.open_ms / 1000} detik)`);
    } catch (e) {
      setIsError(true);
      setPesan(pesanError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Jumlah pakan (gram)</Text>
      <TextInput
        style={styles.input}
        value={grams}
        onChangeText={setGrams}
        keyboardType="number-pad"
      />
      <Pressable
        style={[styles.button, busy && styles.buttonOff]}
        onPress={onFeed}
        disabled={busy}
      >
        <Text style={styles.buttonText}>{busy ? "Mengirim..." : "Beri pakan sekarang"}</Text>
      </Pressable>
      {pesan !== "" && (
        <Text style={{ color: isError ? "#dc2626" : "#16a34a", marginTop: 12 }}>{pesan}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60, backgroundColor: "#fff" },
  label: { fontSize: 14, fontWeight: "600", color: "#111", marginBottom: 6 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 10, color: "#111" },
  button: { backgroundColor: "#2563eb", borderRadius: 8, padding: 14, marginTop: 20, alignItems: "center" },
  buttonOff: { opacity: 0.5 },
  buttonText: { color: "#fff", fontWeight: "600" },
});