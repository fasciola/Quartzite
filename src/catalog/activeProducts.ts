import { Product } from '../types';
import { CATEGORIES } from './categories';
import { ORDERS_CATALOG_PRODUCTS } from './ordersCatalog';

const ACTIVE_CATALOG_PRODUCTS = ORDERS_CATALOG_PRODUCTS;

const CATEGORY_LABELS = new Map(CATEGORIES.map((category) => [category.id, category.name]));

export const PRODUCTS: Product[] = ACTIVE_CATALOG_PRODUCTS.map((product) => ({
  id: product.id,
  name: product.name,
  category: product.category,
  brand: product.brand,
  description: product.description,
  imageUrl: product.imageUrl,
  specifications: [
    `SKU: ${product.sku}`,
    `CATEGORY: ${CATEGORY_LABELS.get(product.category) || 'Quartzite Catalog'}`,
    'AVAILABILITY: Request current availability'
  ],
  features: ['Available for commercial quotation from Quartzite Trading Services'],
  isFeatured: false,
  inStock: true
}));
