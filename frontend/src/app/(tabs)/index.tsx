import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProductCard } from '@/components/ProductCard';
import { SectionHeader } from '@/components/SectionHeader';
import { AppColors, Radius, Spacing } from '@/constants/appTheme';
import {
  getCatalogStats,
  getCategories,
  getHotDeals,
  getProducts,
  getTopSelling,
} from '@/services/productService';
import type { Category, Product } from '@/types/product';

function getCategorySymbol(icon: string) {
  switch (icon) {
    case 'headset':
      return { ios: 'headphones', android: 'headphones', web: 'headphones' } as const;
    case 'book':
      return { ios: 'book.fill', android: 'menu_book', web: 'menu_book' } as const;
    case 'home':
      return { ios: 'house.fill', android: 'home', web: 'home' } as const;
    default:
      return { ios: 'square.grid.2x2.fill', android: 'grid_view', web: 'grid_view' } as const;
  }
}

function chunkRows(items: Product[]): Product[][] {
  const rows: Product[][] = [];
  for (let i = 0; i < items.length; i += 2) {
    rows.push(items.slice(i, i + 2));
  }
  return rows;
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const stats = getCatalogStats();
  const [products, setProducts] = useState<Product[]>([]);
  const [hotDeals, setHotDeals] = useState<Product[]>([]);
  const [topSelling, setTopSelling] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [visibleCount, setVisibleCount] = useState(20);

  const loadData = useCallback(async () => {
    const [allProducts, deals, bestSellers, categoryList] = await Promise.all([
      getProducts(),
      getHotDeals(35, 12),
      getTopSelling(10),
      getCategories(),
    ]);
    setProducts(allProducts);
    setHotDeals(deals);
    setTopSelling(bestSellers);
    setCategories(categoryList);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const visibleProducts = products.slice(0, visibleCount);
  const productRows = chunkRows(visibleProducts);
  const remainingCount = Math.max(0, products.length - visibleCount);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <View style={styles.brandRow}>
          <View>
            <Text style={styles.brandTitle}>TikiDeal</Text>
            <Text style={styles.brandTagline}>Săn giá đáy • Không giá ảo</Text>
          </View>
          <View style={styles.dealCountPill}>
            <Text style={styles.dealCountText}>{hotDeals.length} deal hot</Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.push('/search')}
          style={({ pressed }) => [styles.searchBar, pressed && styles.pressed]}>
          <SymbolView
            name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
            size={18}
            tintColor={AppColors.textSecondary}
          />
          <Text style={styles.searchPlaceholder}>Tìm tiểu thuyết, trinh thám, light novel...</Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={AppColors.primary}
          />
        }>
        <View style={styles.bannerCard}>
          <View style={styles.bannerContent}>
            <View style={styles.bannerBadge}>
              <Text style={styles.bannerBadgeText}>DỮ LIỆU SÁCH TIKI THẬT</Text>
            </View>
            <Text style={styles.bannerTitle}>
              {stats.totalRawProducts.toLocaleString('vi-VN')} đầu sách • {stats.categoryCount} thể loại
            </Text>
            <Text style={styles.bannerSubtitle}>
              Đang hiển thị {stats.loadedProducts} tựa sách nổi bật & giảm giá sâu nhất từ dữ liệu đã cào.
            </Text>
            <Pressable
              onPress={() => router.push('/(tabs)/deals')}
              style={({ pressed }) => [styles.bannerButton, pressed && styles.pressed]}>
              <Text style={styles.bannerButtonText}>Săn deal ngay</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeader title="Danh mục nổi bật" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}>
            {categories.map((category) => (
              <Pressable
                key={category.id}
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/categories',
                    params: { categoryId: category.id },
                  })
                }
                style={({ pressed }) => [styles.categoryItem, pressed && styles.pressed]}>
                <View style={styles.categoryIconBox}>
                  <SymbolView
                    name={getCategorySymbol(category.icon)}
                    size={22}
                    tintColor={AppColors.primary}
                  />
                </View>
                <Text style={styles.categoryName} numberOfLines={2}>
                  {category.name}
                </Text>
                <Text style={styles.categoryCount}>{category.product_count} SP</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <SectionHeader
            title="🔥 Deal giảm sâu nhất"
            subtitle="Ưu đãi thực tế từ 35% trở lên"
            actionLabel="Xem tất cả ›"
            onActionPress={() => router.push('/(tabs)/deals')}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}>
            {hotDeals.map((item) => (
              <ProductCard key={item.id} product={item} variant="horizontal" />
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <SectionHeader
            title="🏆 Bán chạy & Đánh giá cao"
            subtitle="Được nhiều người mua kiểm chứng"
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}>
            {topSelling.map((item) => (
              <ProductCard key={item.id} product={item} variant="horizontal" />
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <SectionHeader
            title="✨ Gợi ý hôm nay"
            subtitle={`Đang hiển thị ${visibleProducts.length} / ${products.length} đầu sách`}
          />
          <View style={styles.grid}>
            {productRows.map((row, rowIndex) => (
              <View key={rowIndex} style={styles.gridRow}>
                {row.map((item) => (
                  <ProductCard key={item.id} product={item} variant="grid" />
                ))}
                {row.length === 1 ? <View style={styles.gridSpacer} /> : null}
              </View>
            ))}
          </View>
          {remainingCount > 0 ? (
            <Pressable
              onPress={() => setVisibleCount((prev) => prev + 20)}
              style={({ pressed }) => [styles.loadMoreButton, pressed && styles.pressed]}>
              <Text style={styles.loadMoreText}>
                Xem thêm (+{Math.min(20, remainingCount)} sản phẩm)
              </Text>
            </Pressable>
          ) : null}
        </View>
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
    backgroundColor: AppColors.primary,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  brandTagline: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 1,
  },
  dealCountPill: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.pill,
  },
  dealCountText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: AppColors.surface,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 42,
  },
  searchPlaceholder: {
    fontSize: 14,
    color: AppColors.textSecondary,
    flex: 1,
  },
  pressed: {
    opacity: 0.85,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
    gap: Spacing.xl,
  },
  bannerCard: {
    marginHorizontal: Spacing.lg,
    backgroundColor: '#0F4C81',
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  bannerContent: {
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  bannerBadge: {
    alignSelf: 'flex-start',
    backgroundColor: AppColors.dealRed,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.sm,
  },
  bannerBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 24,
  },
  bannerSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 19,
  },
  bannerButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 9,
    borderRadius: Radius.pill,
    marginTop: 4,
  },
  bannerButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F4C81',
  },
  section: {
    gap: Spacing.xs,
  },
  horizontalList: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  categoryItem: {
    width: 104,
    backgroundColor: AppColors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: AppColors.border,
    padding: Spacing.sm,
    alignItems: 'center',
    gap: 6,
  },
  categoryIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: AppColors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryName: {
    fontSize: 12,
    fontWeight: '600',
    color: AppColors.textPrimary,
    textAlign: 'center',
    lineHeight: 16,
    minHeight: 32,
  },
  categoryCount: {
    fontSize: 11,
    color: AppColors.textSecondary,
  },
  grid: {
    paddingHorizontal: Spacing.lg,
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
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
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
