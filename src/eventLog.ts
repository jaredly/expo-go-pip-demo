import { useSyncExternalStore } from 'react';

// A tiny global log, so every screen shows the same Picture in Picture events.
// It lives outside React state because the video screen can unmount while PiP keeps running.

export type LogEntry = { id: number; time: string; message: string };

let entries: LogEntry[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

export function log(message: string) {
  const time = new Date().toLocaleTimeString();
  entries = [{ id: nextId++, time, message }, ...entries].slice(0, 50);
  console.log(`[pip-demo] ${message}`);
  listeners.forEach((listener) => listener());
}

export function clearLog() {
  entries = [];
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useLog(): LogEntry[] {
  return useSyncExternalStore(subscribe, () => entries);
}
