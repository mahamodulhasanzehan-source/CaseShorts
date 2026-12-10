import type { UnboxedDrop } from '@/types/shorts';

const HISTORY_KEY = 'shorts_case_drop_history_v1';

export function loadDropHistory(): UnboxedDrop[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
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
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(drops.slice(0, 60)));
  } catch {
    // ignore storage quota errors
  }
}
