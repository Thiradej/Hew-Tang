import { useEffect, useState } from 'react';

// Like useState, but the value is saved to localStorage and restored on reload.
// Storage can be blocked (private mode, full quota), so failures fall back to in-memory state.
export function usePersistentState<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore: data still lives in memory for this session
    }
  }, [key, value]);

  return [value, setValue] as const;
}
