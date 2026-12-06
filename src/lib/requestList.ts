import { useSyncExternalStore } from 'react';

/** The visitor's quotation request list ("cart"). Kept in localStorage so it survives refreshes and page changes. */

export interface RequestItem {
  id: string;
  name: string;
  brand: string;
  sku: string;
  quantity: number;
}

const STORAGE_KEY = 'quartzite.requestList.v1';
/** The inquiry message is limited to 4000 characters on the server; 25 short lines fit with room for the visitor's text. */
export const MAX_ITEMS = 25;
const MAX_QUANTITY = 99999;

const listeners = new Set<() => void>();
let items: RequestItem[] = load();

function load(): RequestItem[] {
  try {
    const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry): entry is RequestItem => !!entry && typeof entry.id === 'string' && typeof entry.name === 'string')
      .map((entry) => ({
        id: entry.id,
        name: String(entry.name).slice(0, 200),
        brand: typeof entry.brand === 'string' ? entry.brand.slice(0, 80) : '',
        sku: typeof entry.sku === 'string' ? entry.sku.slice(0, 80) : '',
        quantity: clampQuantity(entry.quantity),
      }))
      .slice(0, MAX_ITEMS);
  } catch {
    return [];
  }
}

function clampQuantity(value: unknown): number {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n >= 1 ? Math.min(n, MAX_QUANTITY) : 1;
}

function commit(next: RequestItem[]) {
  items = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* storage unavailable (private mode): the list still works for this visit */
  }
  listeners.forEach((listener) => listener());
}

export const requestList = {
  add(product: { id: string; name: string; brand: string; sku?: string }) {
    if (items.some((item) => item.id === product.id) || items.length >= MAX_ITEMS) return;
    commit([...items, { id: product.id, name: product.name, brand: product.brand, sku: product.sku ?? '', quantity: 1 }]);
  },
  remove(id: string) {
    commit(items.filter((item) => item.id !== id));
  },
  setQuantity(id: string, quantity: number) {
    commit(items.map((item) => (item.id === id ? { ...item, quantity: clampQuantity(quantity) } : item)));
  },
  clear() {
    commit([]);
  },
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useRequestList(): RequestItem[] {
  return useSyncExternalStore(subscribe, () => items, () => items);
}

/** Plain-text block appended to the inquiry message so staff see exactly what was requested. */
export function formatRequestItems(list: RequestItem[]): string {
  if (!list.length) return '';
  const lines = list.map(
    (item, index) => `${index + 1}. ${item.name.slice(0, 70)}${item.sku ? ` [${item.sku.replace(/^SKU:\s*/i, '')}]` : ''} x ${item.quantity}`,
  );
  return `Requested items (${list.length}):\n${lines.join('\n')}`;
}
