import type { ShortItem, UnboxedDrop } from '@/types/shorts';

const KEYS = {
  customShorts: 'shorts_case_custom_pool_v1',
  dropHistory: 'shorts_case_drop_history_v1',
  soundMuted: 'shorts_case_muted_v1',
  autoOpen: 'shorts_case_auto_open_v1',
} as const;

export function loadCustomShorts(): ShortItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KEYS.customShorts);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomShorts(items: ShortItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.customShorts, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

export function loadDropHistory(): UnboxedDrop[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KEYS.dropHistory);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDropHistory(drops: UnboxedDrop[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.dropHistory, JSON.stringify(drops.slice(0, 60)));
  } catch {
    // ignore storage quota errors
  }
}

export function loadBooleanPref(key: 'soundMuted' | 'autoOpen', fallback = false): boolean {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(KEYS[key]);
    return raw === null ? fallback : raw === 'true';
  } catch {
    return fallback;
  }
}

export function saveBooleanPref(key: 'soundMuted' | 'autoOpen', value: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS[key], String(value));
  } catch {
    // ignore storage quota errors
  }
}
