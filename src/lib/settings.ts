import { useCallback, useEffect, useState } from 'react';

/**
 * Small settings kept on this device (which game you play, read aloud on or
 * off). Storage can be missing or blocked (private windows), so values are
 * also kept in memory for this visit.
 */
const EVENT = 'splash-setting';
const memory = new Map<string, string | null>();

export function readSetting(key: string): string | null {
  try {
    const v = window.localStorage.getItem(key);
    if (v !== null) return v;
  } catch {
    // Fall through to the in-memory copy.
  }
  return memory.get(key) ?? null;
}

export function writeSetting(key: string, value: string | null): void {
  memory.set(key, value);
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Kept in memory only.
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
}

/** A setting shared by every component that uses the same key. */
export function useSetting(key: string): [string | null, (value: string | null) => void] {
  const [value, setValue] = useState(() => readSetting(key));
  useEffect(() => {
    const onChange = (e: Event) => {
      if (e instanceof CustomEvent ? e.detail === key : (e as StorageEvent).key === key) setValue(readSetting(key));
    };
    window.addEventListener(EVENT, onChange);
    window.addEventListener('storage', onChange);
    return () => {
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener('storage', onChange);
    };
  }, [key]);
  const set = useCallback((v: string | null) => writeSetting(key, v), [key]);
  return [value, set];
}
