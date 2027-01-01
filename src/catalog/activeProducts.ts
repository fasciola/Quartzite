import { useSyncExternalStore } from 'react';
import { Product } from '../types';
import { CATEGORIES } from './categories';
import { ORDERS_CATALOG_PRODUCTS } from './ordersCatalog';
import type { CatalogProductSeed } from './types';

/**
 * The product list shown on the website.
 *
 * It starts with the saved copy in ordersCatalog.ts and is replaced by the current list from
 * Quartzite Orders (Manage Products: active, not archived, with a photo) as soon as that arrives.
 * If the system cannot be reached, visitors keep seeing the saved copy.
 * Stock is deliberately not shown: the website has no stock figures.
 */

const CATEGORY_LABELS = new Map(CATEGORIES.map((category) => [category.id, category.name]));
const CATEGORY_IDS = new Map(CATEGORIES.map((category) => [category.name.toLowerCase(), category.id]));
const SAVED_BY_ID = new Map(ORDERS_CATALOG_PRODUCTS.map((product) => [product.id, product]));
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
    const saved = SAVED_BY_ID.get(id);
    const category = CATEGORY_IDS.get(text(row?.category).toLowerCase()) ?? saved?.category;
    if (!id || !name || !category || !imageUrl.startsWith('https://')) return [];
    const upperName = name.toUpperCase();
    return [
      toProduct({
        id,
        sku: text(row?.sku),
        name,
        category,
        brand: saved?.brand ?? KNOWN_BRANDS.find((brand) => upperName.includes(brand)) ?? 'QUARTZITE',
        description: text(row?.description) || name,
        imageUrl,
      }),
    ];
  });
}

let products: Product[] = ORDERS_CATALOG_PRODUCTS.map(toProduct);
let requested = false;
const listeners = new Set<() => void>();

async function loadLiveCatalog() {
  const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '');
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
  if (!url || !key) return;
  try {
    const response = await fetch(`${url}/rest/v1/rpc/get_public_catalog_rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: key, Authorization: `Bearer ${key}` },
      body: '{}',
    });
    if (!response.ok) return;
    const live = fromLiveCatalog(await response.json());
    if (!live.length) return;
    products = live;
    listeners.forEach((listener) => listener());
  } catch {
    /* offline or unavailable: the saved copy stays on screen */
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!requested) {
    requested = true;
    void loadLiveCatalog();
  }
  return () => {
    listeners.delete(listener);
  };
}

export function useProducts(): Product[] {
  return useSyncExternalStore(subscribe, () => products, () => products);
}
