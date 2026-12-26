export interface ProductSpec {
  name: string;
  value: string;
}

export interface ProductSeller {
  name: string;
  is_official: boolean;
}

export interface PricePoint {
  date: string; // YYYY-MM-DD
  price: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  product_count: number;
  total_count?: number;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  original_price: number;
  discount_rate: number;
  thumbnail_url: string;
  images: string[];
  rating_average: number;
  review_count: number;
  quantity_sold: number;
  category_id: string;
  category_name: string;
  badges: string[];
  product_url: string;
  short_description: string;
  description: string;
  specifications: ProductSpec[];
  seller: ProductSeller;
  price_history: PricePoint[];
  crawled_at?: string;
}

export interface CatalogStats {
  totalRawProducts: number;
  loadedProducts: number;
  categoryCount: number;
  generatedAt: string;
}

export type ProductSortOption =
  | 'popular'
  | 'best_selling'
  | 'biggest_discount'
  | 'price_asc'
  | 'price_desc';

export interface SearchProductOptions {
  query?: string;
  categoryId?: string;
  minDiscount?: number;
  minRating?: number;
  maxPrice?: number;
  sortBy?: ProductSortOption;
}
