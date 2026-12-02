import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { DEFAULT_HOST, loadSettings, saveSettings } from "@/lib/settings";
import { getStatus, pesanError } from "@/lib/api";

export default function SettingsScreen() {
  const [host, setHost] = useState(DEFAULT_HOST);
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [pesan, setPesan] = useState("");

  const [hasilTes, setHasilTes] = useState("");

  useEffect(() => {
    loadSettings().then((s) => {
      setHost(s.host);
      setToken(s.token);
      setLoading(false);
    });
  }, []);

  const onSave = async () => {
    await saveSettings({ host, token });
    setPesan("Tersimpan");
  };

    const onTes = async () => {
    await saveSettings({ host, token });
    setHasilTes("Menghubungi alat...");
    try {
        const s = await getStatus();
        setHasilTes(`Terhubung. Berat mangkuk: ${s.bowl_weight_g} g`);
    } catch (e) {
        setHasilTes(pesanError(e));
    }
    };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Memuat...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Alamat alat</Text>
      <TextInput
        style={styles.input}
        value={host}
        onChangeText={(t) => { setHost(t); setPesan(""); }}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        placeholder="petfeeder.local atau 192.168.1.50"
      />
      <Text style={styles.hint}>
        Kalau petfeeder.local tidak terjangkau di HP, pakai alamat IP ESP32.
      </Text>

      <Text style={styles.label}>Token</Text>
      <TextInput
        style={styles.input}
        value={token}
        onChangeText={(t) => { setToken(t); setPesan(""); }}
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry
        placeholder="Token yang sama dengan di ESP32"
      />

      <Pressable style={styles.button} onPress={onSave}>
        <Text style={styles.buttonText}>Simpan</Text>
      </Pressable>
      {pesan !== "" && <Text style={styles.ok}>{pesan}</Text>}

        <Pressable style={styles.button} onPress={onTes}>
        <Text style={styles.buttonText}>Tes koneksi</Text>
        </Pressable>
        {hasilTes !== "" && <Text style={styles.text}>{hasilTes}</Text>}

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60, backgroundColor: "#fff" },
  text: { color: "#111" },
  label: { fontSize: 14, fontWeight: "600", color: "#111", marginTop: 16, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 10, color: "#111" },
  hint: { fontSize: 12, color: "#666", marginTop: 6 },
  button: { backgroundColor: "#2563eb", borderRadius: 8, padding: 12, marginTop: 24, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "600" },
  ok: { color: "#16a34a", marginTop: 12 },
});