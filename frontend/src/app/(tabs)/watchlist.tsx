import { Image } from 'expo-image';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookCover } from '@/components/BookCover';
import { EmptyState } from '@/components/EmptyState';
import { AppColors, Radius, Spacing } from '@/constants/appTheme';
import { useWatchlist } from '@/context/WatchlistContext';
import { getProducts } from '@/services/productService';
import type { Product } from '@/types/product';
import { formatDiscount, formatPriceVND } from '@/utils/format';

export default function WatchlistScreen() {
  const insets = useSafeAreaInsets();
  const { watchedIds, toggleWatch } = useWatchlist();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    void getProducts().then(setProducts);
  }, []);

  const watchedProducts = useMemo(() => {
    const productMap = new Map(products.map((item) => [item.id, item]));
    return watchedIds
      .map((id) => productMap.get(id))
      .filter((item): item is Product => Boolean(item));
  }, [products, watchedIds]);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <Text style={styles.headerTitle}>Đang theo dõi</Text>
        <Text style={styles.headerSubtitle}>
          {watchedProducts.length} sản phẩm trong danh sách canh giá
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {watchedProducts.length === 0 ? (
          <EmptyState
            title="Chưa có sản phẩm nào"
            description="Bấm biểu tượng trái tim trên sản phẩm để lưu lại và theo dõi biến động giá."
            actionLabel="Khám phá Deal hot"
            onActionPress={() => router.push('/(tabs)/deals')}
          />
        ) : (
          <View style={styles.list}>
            {watchedProducts.map((product) => {
              const historyPrices = product.price_history.map((point) => point.price);
              const minHistoryPrice =
                historyPrices.length > 0 ? Math.min(...historyPrices, product.price) : product.price;
              const isLowest = historyPrices.length >= 2 && product.price <= minHistoryPrice;
              const hasDiscount = product.discount_rate > 0;

              return (
                <Pressable
                  key={product.id}
                  onPress={() =>
                    router.push({ pathname: '/product/[id]', params: { id: product.id } })
                  }
                  style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
                  <View style={styles.imageWrapper}>
                    {product.thumbnail_url ? (
                      <Image
                        source={{ uri: product.thumbnail_url }}
                        style={styles.image}
                        contentFit="cover"
                        transition={200}
                      />
                    ) : (
                      <BookCover
                        title={product.name}
                        categoryName={product.category_name}
                        categoryId={product.category_id}
                        size="card"
                      />
                    )}
                    {hasDiscount ? (
                      <View style={styles.discountBadge}>
                        <Text style={styles.discountText}>
                          {formatDiscount(product.discount_rate)}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <View style={styles.info}>
                    <Text style={styles.name} numberOfLines={2}>
                      {product.name}
                    </Text>

                    <View style={styles.priceRow}>
                      <Text style={styles.price}>{formatPriceVND(product.price)}</Text>
                      {hasDiscount ? (
                        <Text style={styles.originalPrice}>
                          {formatPriceVND(product.original_price)}
                        </Text>
                      ) : null}
                    </View>

                    {isLowest ? (
                      <View style={styles.lowestTag}>
                        <Text style={styles.lowestTagText}>● Đang ở giá đáy</Text>
                      </View>
                    ) : hasDiscount ? (
                      <View style={styles.lowestTag}>
                        <Text style={styles.lowestTagText}>
                          Tiết kiệm {formatPriceVND(product.original_price - product.price)}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <Pressable
                    onPress={(event) => {
                      event.stopPropagation();
                      toggleWatch(product.id);
                    }}
                    hitSlop={8}
                    style={styles.removeButton}
                    accessibilityLabel="Xóa khỏi theo dõi">
                    <SymbolView
                      name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }}
                      size={20}
                      tintColor={AppColors.textSecondary}
                    />
                  </Pressable>
                </Pressable>
              );
            })}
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
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: AppColors.textPrimary,
  },
  headerSubtitle: {
    fontSize: 13,
    color: AppColors.textSecondary,
    marginTop: 2,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  list: {
    gap: Spacing.md,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: AppColors.border,
    padding: Spacing.sm,
    gap: Spacing.md,
  },
  pressed: {
    opacity: 0.9,
  },
  imageWrapper: {
    width: 84,
    height: 84,
    borderRadius: Radius.sm,
    overflow: 'hidden',
    backgroundColor: '#F0F2F5',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: AppColors.dealRed,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  discountText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  info: {
    flex: 1,
    gap: 5,
  },
  name: {
    fontSize: 13,
    fontWeight: '600',
    color: AppColors.textPrimary,
    lineHeight: 18,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    flexWrap: 'wrap',
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    color: AppColors.dealRed,
  },
  originalPrice: {
    fontSize: 11,
    color: AppColors.textMuted,
    textDecorationLine: 'line-through',
  },
  lowestTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#E6F7EE',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.pill,
  },
  lowestTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: AppColors.successGreen,
  },
  removeButton: {
    padding: Spacing.xs,
  },
});
