import { Link } from "expo-router";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useDeviceStatus } from "@/hooks/use-device-status";
import type { DeviceStatus } from "@/lib/api";

const NAMA_ALERT: Record<string, string> = {
  hopper_low: "Pakan hampir habis",
  hopper_sensor_error: "Sensor hopper bermasalah",
  tank_empty: "Air di tangki habis",
  rtc_error: "Jam alat bermasalah",
};

function statusAir(s: DeviceStatus): string {
  if (s.water_full) return "Penuh";
  if (s.water_low) return "Rendah";
  return "Cukup";
}

export default function Dashboard() {
  const { status, error, updatedAt, refresh } = useDeviceStatus();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} />}
    >
      <Text style={styles.title}>Smart Pet Feeder</Text>

      {error ? (
        <View style={[styles.banner, styles.bannerError]}>
          <Text style={styles.bannerText}>{error}</Text>
          <Link href="/settings" style={styles.link}>Buka Pengaturan</Link>
        </View>
      ) : (
        <View style={[styles.banner, styles.bannerOk]}>
          <Text style={styles.bannerText}>
            {status ? `Terhubung · ${updatedAt?.toLocaleTimeString()}` : "Menghubungi alat..."}
          </Text>
        </View>
      )}

      {status && (
        <>
          {status.alerts.length > 0 && (
            <View style={[styles.card, styles.cardAlert]}>
              <Text style={styles.cardTitle}>Peringatan</Text>
              {status.alerts.map((a) => (
                <Text key={a} style={styles.alertText}>• {NAMA_ALERT[a] ?? a}</Text>
              ))}
            </View>
          )}

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Mangkuk makan</Text>
            <Text style={styles.value}>{status.bowl_weight_g} g</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Pakan di hopper</Text>
            {status.hopper_pct < 0 ? (
              <Text style={styles.value}>Sensor error</Text>
            ) : (
              <>
                <Text style={styles.value}>{status.hopper_pct}%</Text>
                <View style={styles.barBg}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${status.hopper_pct}%`,
                        backgroundColor: status.hopper_pct <= 15 ? "#dc2626" : "#16a34a",
                      },
                    ]}
                  />
                </View>
              </>
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Air mangkuk minum</Text>
            <Text style={styles.value}>{statusAir(status)}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Air di tangki</Text>
            <Text style={styles.value}>{status.tank_empty ? "Hampir habis" : "Ada"}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Info alat</Text>
            <Text style={styles.small}>Sinyal WiFi: {status.rssi} dBm</Text>
            <Text style={styles.small}>Jam alat: {status.time || "-"}</Text>
          </View>
        </>
      )}

      <Link href="/control" style={styles.link}>Kontrol Pemberian Pakan</Link>
      <Link href="/settings" style={styles.link}>Pengaturan</Link>
    
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f3f4f6" },
  content: { padding: 20, paddingTop: 60, gap: 12 },
  title: { fontSize: 22, fontWeight: "700", color: "#111" },
  banner: { borderRadius: 8, padding: 10, gap: 4 },
  bannerOk: { backgroundColor: "#dcfce7" },
  bannerError: { backgroundColor: "#fee2e2" },
  bannerText: { color: "#111" },
  card: { backgroundColor: "#fff", borderRadius: 10, padding: 14, gap: 6 },
  cardAlert: { backgroundColor: "#fef3c7" },
  cardTitle: { fontSize: 13, color: "#666" },
  value: { fontSize: 24, fontWeight: "700", color: "#111" },
  alertText: { color: "#92400e" },
  small: { color: "#111" },
  barBg: { height: 10, backgroundColor: "#e5e7eb", borderRadius: 5, overflow: "hidden" },
  barFill: { height: 10 },
  link: { color: "#2563eb", fontWeight: "600" },
});