import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY_HOST = "petfeeder.host";
const KEY_TOKEN = "petfeeder.token";

export const DEFAULT_HOST = "petfeeder.local";

export type DeviceSettings = { host: string; token: string };

// Buang http:// dan garis miring di akhir
export function cleanHost(input: string): string {
  return input.trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "");
}

export async function loadSettings(): Promise<DeviceSettings> {
  const [host, token] = await Promise.all([
    AsyncStorage.getItem(KEY_HOST),
    AsyncStorage.getItem(KEY_TOKEN),
  ]);
  return { host: host ?? DEFAULT_HOST, token: token ?? "" };
}

export async function saveSettings(s: DeviceSettings): Promise<void> {
  await AsyncStorage.multiSet([
    [KEY_HOST, cleanHost(s.host) || DEFAULT_HOST],
    [KEY_TOKEN, s.token.trim()],
  ]);
}