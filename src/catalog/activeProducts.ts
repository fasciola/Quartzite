import { useSyncExternalStore } from 'react';
import { Product } from '../types';
import { CATEGORIES, OTHER_PRODUCTS_CATEGORY_ID } from './categories';
import { ORDERS_CATALOG_PRODUCTS } from './ordersCatalog';
import type { CatalogProductSeed } from './types';

// Quartzite Orders supplies the active, photographed catalog. The saved data is
// used for brand labels only, so retired products cannot return during an outage.
const CATEGORY_LABELS = new Map(CATEGORIES.map((category) => [category.id, category.name]));
const CATEGORY_IDS = new Map(CATEGORIES.map((category) => [category.name.toLowerCase(), category.id]));
CATEGORY_IDS.set('safety shirts', 'workwear-hi-vis');
CATEGORY_IDS.set('safety trousers', 'workwear-hi-vis');
const SAVED_BRANDS = new Map(ORDERS_CATALOG_PRODUCTS.map(({ id, brand }) => [id, brand]));
/** Longest first, so "ROBUST WORKWEAR" is tried before shorter names. */
const KNOWN_BRANDS = Array.from(new Set(ORDERS_CATALOG_PRODUCTS.map((product) => product.brand)))
  .filter((brand) => brand !== 'QUARTZITE')
  .sort((a, b) => b.length - a.length);

function toProduct(product: CatalogProductSeed): Product {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    brand: product.brand,
    description: product.description,
    imageUrl: product.imageUrl,
    specifications: [
      `SKU: ${product.sku}`,
      `CATEGORY: ${CATEGORY_LABELS.get(product.category) || 'Quartzite Catalog'}`,
      'AVAILABILITY: Request current availability',
    ],
    features: ['Available for commercial quotation from Quartzite Trading Services'],
    isFeatured: false,
  };
}

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

/** Turns the answer from get_public_catalog_rpc into website products. Rows that cannot be shown are left out. */
export function fromLiveCatalog(rows: unknown): Product[] {
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((row: Record<string, unknown> | null) => {
    const id = text(row?.id);
    const name = text(row?.name);
    const imageUrl = text(row?.image_url);
    const category = CATEGORY_IDS.get(text(row?.category).toLowerCase()) ?? OTHER_PRODUCTS_CATEGORY_ID;
    if (!id || !name || !imageUrl.startsWith('https://')) return [];
    const upperName = name.toUpperCase();
    return [
      toProduct({
        id,
        sku: text(row?.sku),
        name,
        category,
        brand: SAVED_BRANDS.get(id) ?? KNOWN_BRANDS.find((brand) => upperName.includes(brand)) ?? 'QUARTZITE',
        description: text(row?.description) || name,
        imageUrl,
      }),
    ];
  });
}

type Catalog = {
  status: 'loading' | 'ready' | 'unavailable';
  products: Product[];
};

let catalog: Catalog = { status: 'loading', products: [] };
let requested = false;
const listeners = new Set<() => void>();

function publish(next: Catalog) {
  catalog = next;
  listeners.forEach((listener) => listener());
}

export async function refreshCatalog() {
  if (requested && catalog.status === 'loading') return;
  requested = true;
  publish({ status: 'loading', products: [] });
  const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '');
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
  try {
    if (!url || !key) throw new Error('Catalog is unavailable');
    const products: Product[] = [];
    const pageSize = 200;
    for (let offset = 0; ; offset += pageSize) {
      const params = new URLSearchParams({ order: 'name.asc,id.asc', limit: String(pageSize), offset: String(offset) });
      const response = await fetch(`${url}/rest/v1/rpc/get_public_catalog_rpc?${params}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: key },
        body: '{}',
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new Error('Catalog request failed');
      const rows: unknown = await response.json();
      if (!Array.isArray(rows)) throw new Error('Unexpected catalog response');
      products.push(...fromLiveCatalog(rows));
      if (rows.length < pageSize) break;
    }
    publish({ status: 'ready', products });
  } catch {
    publish({ status: 'unavailable', products: [] });
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!requested) void refreshCatalog();
  return () => {
    listeners.delete(listener);
  };
}

export function useCatalog(): Catalog {
  return useSyncExternalStore(subscribe, () => catalog, () => catalog);
}
