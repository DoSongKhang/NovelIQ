import tikiCatalogData from '@/data/tikiCatalog.json';
import type { CatalogStats, Category, Product, SearchProductOptions } from '@/types/product';

interface TikiCatalogFile {
  generated_at: string;
  total_raw_products: number;
  categories: Category[];
  products: Product[];
}

/**
 * Backed by normalized real Tiki book data generated via `npm run sync-data`.
 * When your backend API is ready, replace these implementations with `fetch(...)` calls
 * while keeping the exported function signatures and return types unchanged.
 */
const CATALOG = tikiCatalogData as TikiCatalogFile;
const PRODUCTS: Product[] = CATALOG.products;
const CATEGORIES: Category[] = CATALOG.categories;

export function getCatalogStats(): CatalogStats {
  return {
    totalRawProducts: CATALOG.total_raw_products,
    loadedProducts: PRODUCTS.length,
    categoryCount: CATEGORIES.length,
    generatedAt: CATALOG.generated_at,
  };
}

export async function getProducts(limit?: number): Promise<Product[]> {
  return typeof limit === 'number' ? PRODUCTS.slice(0, limit) : [...PRODUCTS];
}

export async function getHotDeals(minDiscount = 40, limit?: number): Promise<Product[]> {
  const deals = PRODUCTS.filter((item) => item.discount_rate >= minDiscount).sort(
    (a, b) => b.discount_rate - a.discount_rate || b.quantity_sold - a.quantity_sold,
  );
  return typeof limit === 'number' ? deals.slice(0, limit) : deals;
}

export async function getTopSelling(limit?: number): Promise<Product[]> {
  const sorted = [...PRODUCTS].sort((a, b) => b.quantity_sold - a.quantity_sold);
  return typeof limit === 'number' ? sorted.slice(0, limit) : sorted;
}

export async function getCategories(): Promise<Category[]> {
  return [...CATEGORIES];
}

export async function getProductById(id: string): Promise<Product | undefined> {
  return PRODUCTS.find((item) => item.id === id);
}

export async function searchProducts(options: SearchProductOptions = {}): Promise<Product[]> {
  const { query, categoryId, minDiscount, minRating, maxPrice, sortBy = 'popular' } = options;
  const normalizedQuery = query?.trim().toLowerCase() ?? '';

  const filtered = PRODUCTS.filter((item) => {
    if (categoryId && item.category_id !== categoryId) return false;
    if (typeof minDiscount === 'number' && item.discount_rate < minDiscount) return false;
    if (typeof minRating === 'number' && item.rating_average < minRating) return false;
    if (typeof maxPrice === 'number' && item.price > maxPrice) return false;
    if (normalizedQuery) {
      const haystack = `${item.name} ${item.category_name} ${item.short_description}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) return false;
    }
    return true;
  });

  switch (sortBy) {
    case 'best_selling':
      return filtered.sort((a, b) => b.quantity_sold - a.quantity_sold);
    case 'biggest_discount':
      return filtered.sort(
        (a, b) => b.discount_rate - a.discount_rate || b.quantity_sold - a.quantity_sold,
      );
    case 'price_asc':
      return filtered.sort((a, b) => a.price - b.price);
    case 'price_desc':
      return filtered.sort((a, b) => b.price - a.price);
    case 'popular':
    default:
      return filtered.sort(
        (a, b) => b.quantity_sold - a.quantity_sold || b.review_count - a.review_count,
      );
  }
}
