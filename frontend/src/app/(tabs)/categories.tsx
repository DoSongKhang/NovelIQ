import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/EmptyState';
import { ProductCard } from '@/components/ProductCard';
import { AppColors, Radius, Spacing } from '@/constants/appTheme';
import { getCategories, searchProducts } from '@/services/productService';
import type { Category, Product, ProductSortOption } from '@/types/product';

const SORT_OPTIONS: { key: ProductSortOption; label: string }[] = [
  { key: 'popular', label: 'Phổ biến' },
  { key: 'biggest_discount', label: 'Giảm sâu' },
  { key: 'price_asc', label: 'Giá tăng' },
  { key: 'price_desc', label: 'Giá giảm' },
];

function chunkRows(items: Product[]): Product[][] {
  const rows: Product[][] = [];
  for (let i = 0; i < items.length; i += 2) {
    rows.push(items.slice(i, i + 2));
  }
  return rows;
}

export default function CategoriesScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ categoryId?: string }>();
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<ProductSortOption>('popular');
  const [products, setProducts] = useState<Product[]>([]);
  const [visibleCount, setVisibleCount] = useState(20);

  useEffect(() => {
    void getCategories().then(setCategories);
  }, []);

  useEffect(() => {
    if (typeof params.categoryId === 'string' && params.categoryId.length > 0) {
      setSelectedCategory(params.categoryId);
    }
  }, [params.categoryId]);

  useEffect(() => {
    setVisibleCount(20);
    void searchProducts({
      categoryId: selectedCategory === 'all' ? undefined : selectedCategory,
      sortBy,
    }).then(setProducts);
  }, [selectedCategory, sortBy]);

  const visibleProducts = products.slice(0, visibleCount);
  const rows = chunkRows(visibleProducts);
  const remainingCount = Math.max(0, products.length - visibleCount);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <Text style={styles.headerTitle}>Danh mục sản phẩm</Text>
        <Text style={styles.headerSubtitle}>
          {products.length} sản phẩm đang hiển thị
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}>
          <Pressable
            onPress={() => setSelectedCategory('all')}
            style={[styles.categoryPill, selectedCategory === 'all' && styles.categoryPillActive]}>
            <Text
              style={[
                styles.categoryPillText,
                selectedCategory === 'all' && styles.categoryPillTextActive,
              ]}>
              Tất cả
            </Text>
          </Pressable>

          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => setSelectedCategory(cat.id)}
                style={[styles.categoryPill, active && styles.categoryPillActive]}>
                <Text style={[styles.categoryPillText, active && styles.categoryPillTextActive]}>
                  {cat.name} ({cat.product_count})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sortRow}>
          {SORT_OPTIONS.map((option) => {
            const active = sortBy === option.key;
            return (
              <Pressable
                key={option.key}
                onPress={() => setSortBy(option.key)}
                style={[styles.sortChip, active && styles.sortChipActive]}>
                <Text style={[styles.sortText, active && styles.sortTextActive]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {products.length === 0 ? (
          <EmptyState
            title="Chưa có sản phẩm trong danh mục này"
            description="Hãy chọn danh mục khác để xem các sản phẩm hiện có."
            actionLabel="Xem tất cả"
            onActionPress={() => setSelectedCategory('all')}
          />
        ) : (
          <View style={styles.grid}>
            {rows.map((row, rowIndex) => (
              <View key={rowIndex} style={styles.gridRow}>
                {row.map((item) => (
                  <ProductCard key={item.id} product={item} variant="grid" />
                ))}
                {row.length === 1 ? <View style={styles.gridSpacer} /> : null}
              </View>
            ))}
            {remainingCount > 0 ? (
              <Pressable
                onPress={() => setVisibleCount((prev) => prev + 20)}
                style={styles.loadMoreButton}>
                <Text style={styles.loadMoreText}>
                  Xem thêm (+{Math.min(20, remainingCount)} sách)
                </Text>
              </Pressable>
            ) : null}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  header: {
    backgroundColor: AppColors.surface,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: AppColors.textPrimary,
    paddingHorizontal: Spacing.lg,
  },
  headerSubtitle: {
    fontSize: 13,
    color: AppColors.textSecondary,
    paddingHorizontal: Spacing.lg,
    marginTop: 2,
    marginBottom: Spacing.md,
  },
  categoryRow: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  categoryPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    backgroundColor: AppColors.background,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  categoryPillActive: {
    backgroundColor: AppColors.primary,
    borderColor: AppColors.primary,
  },
  categoryPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: AppColors.textPrimary,
  },
  categoryPillTextActive: {
    color: '#FFFFFF',
  },
  sortRow: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  sortChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radius.sm,
    backgroundColor: AppColors.background,
  },
  sortChipActive: {
    backgroundColor: AppColors.primaryLight,
  },
  sortText: {
    fontSize: 12,
    fontWeight: '600',
    color: AppColors.textSecondary,
  },
  sortTextActive: {
    color: AppColors.primary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  grid: {
    gap: Spacing.sm,
  },
  gridRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  gridSpacer: {
    flex: 1,
  },
  loadMoreButton: {
    marginTop: Spacing.sm,
    paddingVertical: 12,
    borderRadius: Radius.md,
    backgroundColor: AppColors.surface,
    borderWidth: 1,
    borderColor: AppColors.primary,
    alignItems: 'center',
  },
  loadMoreText: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.primary,
  },
});
