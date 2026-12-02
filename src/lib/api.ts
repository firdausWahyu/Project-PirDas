import { loadSettings } from "@/lib/settings";

export type ApiErrorKind =
  | "not_configured"
  | "timeout"
  | "network"
  | "unauthorized"
  | "server"
  | "bad_response";

export class ApiError extends Error {
  kind: ApiErrorKind;
  constructor(kind: ApiErrorKind, message: string) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    Object.setPrototypeOf(this, ApiError.prototype); // agar instanceof bekerja
  }
}

const DEFAULT_TIMEOUT_MS = 5000;

type RequestOptions = {
  method?: "GET" | "POST" | "PUT";
  body?: unknown;
  timeoutMs?: number;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { host, token } = await loadSettings();
  if (!token) {
    throw new ApiError("not_configured", "Token belum diisi di Pengaturan.");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? DEFAULT_TIMEOUT_MS);

  try {
    const res = await fetch(`http://${host}${path}`, {
      method: options.method ?? "GET",
      headers: { "X-Token": token, "Content-Type": "application/json" },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    if (res.status === 401) {
      throw new ApiError("unauthorized", "Token salah. Cek token di Pengaturan.");
    }    
    if (res.status === 409) {
      throw new ApiError("server", "Alat sedang bekerja, coba lagi sebentar.");
    }
    if (!res.ok) {
      throw new ApiError("server", `Alat membalas dengan error (${res.status}).`);
    }
    try {
      return (await res.json()) as T;
    } catch {
      throw new ApiError("bad_response", "Balasan alat bukan JSON yang valid.");
    }
  } catch (e) {
    if (e instanceof ApiError) throw e;
    if (controller.signal.aborted) {
      throw new ApiError("timeout", "Alat tidak merespons. Pastikan HP dan alat di WiFi yang sama.");
    }
    throw new ApiError("network", "Tidak bisa terhubung ke alat. Cek alamat dan WiFi.");
  } finally {
    clearTimeout(timer);
  }
}

export function pesanError(e: unknown): string {
  return e instanceof ApiError ? e.message : "Terjadi kesalahan yang tidak terduga.";
}

export type DeviceStatus = {
  bowl_weight_g: number;
  hopper_pct: number;
  water_low: boolean;
  water_full: boolean;
  tank_empty: boolean;
  tank_mm?: number;
  rssi: number;
  time: string;
  alerts: string[];

};

export const getStatus = () => request<DeviceStatus>("/api/status");

export type FeedResult = { ok: boolean; grams: number; open_ms: number };

export const feed = (grams: number) =>
  request<FeedResult>("/api/feed", { method: "POST", body: { grams } });