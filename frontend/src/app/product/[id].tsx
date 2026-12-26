import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookCover } from '@/components/BookCover';
import { EmptyState } from '@/components/EmptyState';
import { PriceHistoryChart } from '@/components/PriceHistoryChart';
import { ProductCard } from '@/components/ProductCard';
import { SectionHeader } from '@/components/SectionHeader';
import { AppColors, Radius, Spacing } from '@/constants/appTheme';
import { useWatchlist } from '@/context/WatchlistContext';
import { getProductById, searchProducts } from '@/services/productService';
import type { Product } from '@/types/product';
import { formatDiscount, formatPriceVND, formatSoldCount } from '@/utils/format';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { isWatched, toggleWatch } = useWatchlist();

  const [product, setProduct] = useState<Product | null | undefined>(undefined);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    let active = true;
    const productId = typeof id === 'string' ? id : '';

    void (async () => {
      const found = await getProductById(productId);
      if (!active) return;

      setProduct(found ?? null);
      setActiveImageIndex(0);

      if (found) {
        const sameCategory = await searchProducts({ categoryId: found.category_id });
        if (!active) return;
        setSimilarProducts(sameCategory.filter((item) => item.id !== found.id));
      } else {
        setSimilarProducts([]);
      }
    })();

    return () => {
      active = false;
    };
  }, [id]);

  const handleGalleryScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / width);
    if (index !== activeImageIndex) {
      setActiveImageIndex(index);
    }
  };

  const handleOpenOnTiki = async (url: string) => {
    try {
      await WebBrowser.openBrowserAsync(url);
    } catch {
      await Linking.openURL(url);
    }
  };

  if (product === undefined) {
    return <View style={styles.screen} />;
  }

  if (product === null) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + Spacing.lg }]}>
        <EmptyState
          title="Không tìm thấy sản phẩm"
          description="Sản phẩm này có thể đã ngừng bán hoặc đường dẫn không còn hợp lệ."
          actionLabel="Quay lại"
          onActionPress={() => router.back()}
        />
      </View>
    );
  }

  const images = product.images.length > 0 ? product.images : product.thumbnail_url ? [product.thumbnail_url] : [];
  const hasRealImages = images.length > 0;
  const watched = isWatched(product.id);
  const hasDiscount = product.discount_rate > 0;
  const historyPrices = product.price_history.map((point) => point.price);
  const minHistoryPrice =
    historyPrices.length > 0 ? Math.min(...historyPrices, product.price) : product.price;
  const isLowestPrice = historyPrices.length >= 2 && product.price <= minHistoryPrice;

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: insets.bottom + 96 }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.galleryContainer}>
          {hasRealImages ? (
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={handleGalleryScroll}>
              {images.map((uri, index) => (
                <Image
                  key={`${uri}-${index}`}
                  source={{ uri }}
                  style={{ width, height: width }}
                  contentFit="cover"
                  transition={200}
                />
              ))}
            </ScrollView>
          ) : (
            <View style={{ width, height: Math.min(width, 360) }}>
              <BookCover
                title={product.name}
                categoryName={product.category_name}
                categoryId={product.category_id}
                size="detail"
              />
            </View>
          )}

          <View style={[styles.floatingTopBar, { top: insets.top + Spacing.sm }]}>
            <Pressable
              onPress={() => router.back()}
              style={styles.floatingIconButton}
              accessibilityLabel="Quay lại">
              <SymbolView
                name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                size={20}
                tintColor={AppColors.textPrimary}
              />
            </Pressable>

            <Pressable
              onPress={() => toggleWatch(product.id)}
              style={styles.floatingIconButton}
              accessibilityLabel={watched ? 'Bỏ theo dõi giá' : 'Theo dõi giá'}>
              <SymbolView
                name={{
                  ios: watched ? 'heart.fill' : 'heart',
                  android: watched ? 'favorite' : 'favorite_border',
                  web: watched ? 'favorite' : 'favorite_border',
                }}
                size={20}
                tintColor={watched ? AppColors.dealRed : AppColors.textPrimary}
              />
            </Pressable>
          </View>

          {hasRealImages ? (
            <View style={styles.counterPill}>
              <Text style={styles.counterText}>
                {activeImageIndex + 1} / {images.length}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.body}>
          <View style={styles.card}>
            <View style={styles.priceRow}>
              <Text style={styles.salePrice}>{formatPriceVND(product.price)}</Text>
              {hasDiscount ? (
                <>
                  <Text style={styles.originalPrice}>
                    {formatPriceVND(product.original_price)}
                  </Text>
                  <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>
                      {formatDiscount(product.discount_rate)}
                    </Text>
                  </View>
                </>
              ) : null}
            </View>

            {isLowestPrice ? (
              <View style={styles.lowestBanner}>
                <Text style={styles.lowestBannerText}>
                  ✓ Giá thấp nhất trong lịch sử theo dõi gần đây
                </Text>
              </View>
            ) : null}

            <Text style={styles.productName}>{product.name}</Text>

            <View style={styles.metaRow}>
              {product.rating_average > 0 ? (
                <Text style={styles.ratingText}>
                  ★ {product.rating_average.toFixed(1)} ({product.review_count} đánh giá)
                </Text>
              ) : (
                <Text style={styles.newText}>Chưa có đánh giá</Text>
              )}
              <Text style={styles.metaDivider}>•</Text>
              <Text style={styles.soldText}>{formatSoldCount(product.quantity_sold)}</Text>
            </View>

            {product.badges.length > 0 ? (
              <View style={styles.badgesWrap}>
                {product.badges.map((badge) => (
                  <View key={badge} style={styles.badgePill}>
                    <Text style={styles.badgeText}>{badge}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            <View style={styles.sellerRow}>
              <View style={styles.sellerIcon}>
                <SymbolView
                  name={{ ios: 'storefront.fill', android: 'store', web: 'store' }}
                  size={16}
                  tintColor={AppColors.primary}
                />
              </View>
              <Text style={styles.sellerName}>{product.seller.name}</Text>
              {product.seller.is_official ? (
                <View style={styles.officialBadge}>
                  <Text style={styles.officialText}>Official</Text>
                </View>
              ) : null}
            </View>
          </View>

          <PriceHistoryChart
            history={product.price_history}
            currentPrice={product.price}
            originalPrice={product.original_price}
          />

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Mô tả sản phẩm</Text>
            <Text style={styles.shortDescription}>{product.short_description}</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>

          {product.specifications.length > 0 ? (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Thông số kỹ thuật</Text>
              <View style={styles.specTable}>
                {product.specifications.map((spec, index) => (
                  <View
                    key={spec.name}
                    style={[
                      styles.specRow,
                      index % 2 === 1 && styles.specRowAlt,
                    ]}>
                    <Text style={styles.specName}>{spec.name}</Text>
                    <Text style={styles.specValue}>{spec.value}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {similarProducts.length > 0 ? (
            <View style={styles.similarSection}>
              <SectionHeader title="Sản phẩm tương tự" />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.similarList}>
                {similarProducts.map((item) => (
                  <ProductCard key={item.id} product={item} variant="horizontal" />
                ))}
              </ScrollView>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, Spacing.md) }]}>
        <Pressable
          onPress={() => toggleWatch(product.id)}
          style={({ pressed }) => [
            styles.watchButton,
            watched && styles.watchButtonActive,
            pressed && styles.pressed,
          ]}>
          <SymbolView
            name={{
              ios: watched ? 'heart.fill' : 'heart',
              android: watched ? 'favorite' : 'favorite_border',
              web: watched ? 'favorite' : 'favorite_border',
            }}
            size={18}
            tintColor={watched ? AppColors.dealRed : AppColors.textPrimary}
          />
          <Text style={[styles.watchButtonText, watched && styles.watchButtonTextActive]}>
            {watched ? 'Đang theo dõi' : 'Theo dõi giá'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => void handleOpenOnTiki(product.product_url)}
          style={({ pressed }) => [styles.buyButton, pressed && styles.pressed]}>
          <Text style={styles.buyButtonText}>Mua trên Tiki</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  scroll: {
    flex: 1,
  },
  galleryContainer: {
    position: 'relative',
    backgroundColor: '#F0F2F5',
  },
  floatingTopBar: {
    position: 'absolute',
    left: Spacing.md,
    right: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  floatingIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  counterPill: {
    position: 'absolute',
    bottom: Spacing.md,
    right: Spacing.md,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  counterText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  body: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  card: {
    backgroundColor: AppColors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: AppColors.border,
    gap: Spacing.sm,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  salePrice: {
    fontSize: 26,
    fontWeight: '800',
    color: AppColors.dealRed,
  },
  originalPrice: {
    fontSize: 15,
    color: AppColors.textMuted,
    textDecorationLine: 'line-through',
  },
  discountBadge: {
    backgroundColor: AppColors.dealRedLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.sm,
  },
  discountText: {
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.dealRed,
  },
  lowestBanner: {
    backgroundColor: '#E6F7EE',
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
  },
  lowestBannerText: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.successGreen,
  },
  productName: {
    fontSize: 18,
    fontWeight: '700',
    color: AppColors.textPrimary,
    lineHeight: 25,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '600',
    color: AppColors.textPrimary,
  },
  newText: {
    fontSize: 13,
    color: AppColors.primary,
    fontWeight: '600',
  },
  metaDivider: {
    color: AppColors.textMuted,
  },
  soldText: {
    fontSize: 13,
    color: AppColors.textSecondary,
  },
  badgesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  badgePill: {
    backgroundColor: AppColors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.sm,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: AppColors.primary,
  },
  sellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
  },
  sellerIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: AppColors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sellerName: {
    fontSize: 14,
    fontWeight: '600',
    color: AppColors.textPrimary,
  },
  officialBadge: {
    backgroundColor: AppColors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  officialText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  shortDescription: {
    fontSize: 14,
    fontWeight: '600',
    color: AppColors.textPrimary,
    lineHeight: 20,
  },
  description: {
    fontSize: 14,
    color: AppColors.textSecondary,
    lineHeight: 21,
  },
  specTable: {
    borderRadius: Radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  specRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: Spacing.md,
    backgroundColor: AppColors.surface,
  },
  specRowAlt: {
    backgroundColor: AppColors.background,
  },
  specName: {
    flex: 1,
    fontSize: 13,
    color: AppColors.textSecondary,
  },
  specValue: {
    flex: 1.4,
    fontSize: 13,
    fontWeight: '600',
    color: AppColors.textPrimary,
  },
  similarSection: {
    marginHorizontal: -Spacing.md,
    marginTop: Spacing.xs,
    gap: Spacing.xs,
  },
  similarList: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: AppColors.surface,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
  },
  watchButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 46,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: AppColors.border,
    backgroundColor: AppColors.surface,
  },
  watchButtonActive: {
    borderColor: AppColors.dealRed,
    backgroundColor: AppColors.dealRedLight,
  },
  watchButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  watchButtonTextActive: {
    color: AppColors.dealRed,
  },
  buyButton: {
    flex: 1.25,
    height: 46,
    borderRadius: Radius.md,
    backgroundColor: AppColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buyButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.85,
  },
});
