import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { DeviceStatus, getStatus, pesanError } from "@/lib/api";

const INTERVAL_MS = 3000;

export function useDeviceStatus() {
  const [status, setStatus] = useState<DeviceStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const inFlight = useRef(false);

  const refresh = useCallback(async () => {
    if (inFlight.current) return; // jangan menumpuk request saat alat lambat
    inFlight.current = true;
    try {
      const s = await getStatus();
      setStatus(s);
      setError(null);
      setUpdatedAt(new Date());
    } catch (e) {
      setError(pesanError(e));
    } finally {
      inFlight.current = false;
    }
  }, []);

  // polling hanya jalan saat layar ini sedang dibuka
  useFocusEffect(
    useCallback(() => {
      refresh();
      const id = setInterval(refresh, INTERVAL_MS);
      return () => clearInterval(id);
    }, [refresh])
  );

  return { status, error, updatedAt, refresh };
}