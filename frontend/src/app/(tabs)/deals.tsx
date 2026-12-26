import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/EmptyState';
import { ProductCard } from '@/components/ProductCard';
import { AppColors, Radius, Spacing } from '@/constants/appTheme';
import { getProducts } from '@/services/productService';
import type { Product } from '@/types/product';

type DealFilterKey = 'all' | 'disc40' | 'disc50' | 'under200k' | 'topRated' | 'bestSelling';

const DEAL_FILTERS: { key: DealFilterKey; label: string }[] = [
  { key: 'all', label: 'Tất cả Deal' },
  { key: 'disc40', label: 'Giảm ≥ 40%' },
  { key: 'disc50', label: 'Giảm ≥ 50%' },
  { key: 'under200k', label: 'Dưới 200k' },
  { key: 'topRated', label: 'Từ 4.8★' },
  { key: 'bestSelling', label: 'Bán chạy' },
];

function chunkRows(items: Product[]): Product[][] {
  const rows: Product[][] = [];
  for (let i = 0; i < items.length; i += 2) {
    rows.push(items.slice(i, i + 2));
  }
  return rows;
}

export default function DealsScreen() {
  const insets = useSafeAreaInsets();
  const [products, setProducts] = useState<Product[]>([]);
  const [activeFilter, setActiveFilter] = useState<DealFilterKey>('all');
  const [visibleCount, setVisibleCount] = useState(20);

  useEffect(() => {
    void getProducts().then(setProducts);
  }, []);

  useEffect(() => {
    setVisibleCount(20);
  }, [activeFilter]);

  const filteredProducts = useMemo(() => {
    switch (activeFilter) {
      case 'disc40':
        return products
          .filter((item) => item.discount_rate >= 40)
          .sort((a, b) => b.discount_rate - a.discount_rate);
      case 'disc50':
        return products
          .filter((item) => item.discount_rate >= 50)
          .sort((a, b) => b.discount_rate - a.discount_rate);
      case 'under200k':
        return products
          .filter((item) => item.price <= 200_000)
          .sort((a, b) => a.price - b.price);
      case 'topRated':
        return products
          .filter((item) => item.rating_average >= 4.8)
          .sort((a, b) => b.rating_average - a.rating_average);
      case 'bestSelling':
        return [...products].sort((a, b) => b.quantity_sold - a.quantity_sold);
      case 'all':
      default:
        return products
          .filter((item) => item.discount_rate > 0)
          .sort((a, b) => b.discount_rate - a.discount_rate);
    }
  }, [products, activeFilter]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const rows = chunkRows(visibleProducts);
  const remainingCount = Math.max(0, filteredProducts.length - visibleCount);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <Text style={styles.headerTitle}>Săn Deal Hôm Nay</Text>
        <Text style={styles.headerSubtitle}>
          Tìm thấy {filteredProducts.length} deal phù hợp bộ lọc
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}>
          {DEAL_FILTERS.map((filter) => {
            const active = filter.key === activeFilter;
            return (
              <Pressable
                key={filter.key}
                onPress={() => setActiveFilter(filter.key)}
                style={[styles.chip, active && styles.chipActive]}>
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {filter.label}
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
        {filteredProducts.length === 0 ? (
          <EmptyState
            title="Chưa có deal phù hợp"
            description="Thử chọn bộ lọc khác để khám phá thêm các sản phẩm giảm giá."
            actionLabel="Xem tất cả deal"
            onActionPress={() => setActiveFilter('all')}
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
                  Xem thêm (+{Math.min(20, remainingCount)} deal)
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
  chipsRow: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    backgroundColor: AppColors.background,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  chipActive: {
    backgroundColor: AppColors.dealRed,
    borderColor: AppColors.dealRed,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: AppColors.textPrimary,
  },
  chipTextActive: {
    color: '#FFFFFF',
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
    borderColor: AppColors.dealRed,
    alignItems: 'center',
  },
  loadMoreText: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.dealRed,
  },
});
