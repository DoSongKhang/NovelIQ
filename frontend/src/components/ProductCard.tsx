import { Image } from 'expo-image';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { type GestureResponderEvent, Pressable, StyleSheet, Text, View } from 'react-native';

import { BookCover } from '@/components/BookCover';
import { AppColors, Radius, Spacing } from '@/constants/appTheme';
import { useWatchlist } from '@/context/WatchlistContext';
import type { Product } from '@/types/product';
import { formatDiscount, formatPriceVND, formatSoldCount } from '@/utils/format';

interface ProductCardProps {
  product: Product;
  variant?: 'grid' | 'horizontal';
  onPress?: () => void;
}

export function ProductCard({ product, variant = 'grid', onPress }: ProductCardProps) {
  const { isWatched, toggleWatch } = useWatchlist();
  const watched = isWatched(product.id);
  const hasDiscount = product.discount_rate > 0;
  const hasStats = product.rating_average > 0 || product.quantity_sold > 0;
  const primaryBadge = product.badges[0];

  const handlePress = () => {
    if (onPress) {
      onPress();
      return;
    }
    router.push({ pathname: '/product/[id]', params: { id: product.id } });
  };

  const handleToggleWatch = (event: GestureResponderEvent) => {
    event.stopPropagation();
    toggleWatch(product.id);
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.card,
        variant === 'horizontal' ? styles.horizontalCard : styles.gridCard,
        pressed && styles.pressed,
      ]}>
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
            <Text style={styles.discountText}>{formatDiscount(product.discount_rate)}</Text>
          </View>
        ) : null}

        <Pressable
          onPress={handleToggleWatch}
          hitSlop={8}
          style={({ pressed }) => [styles.heartButton, pressed && styles.heartPressed]}
          accessibilityLabel={watched ? 'Bỏ theo dõi giá' : 'Theo dõi giá'}>
          <SymbolView
            name={{
              ios: watched ? 'heart.fill' : 'heart',
              android: watched ? 'favorite' : 'favorite_border',
              web: watched ? 'favorite' : 'favorite_border',
            }}
            size={16}
            tintColor={watched ? AppColors.dealRed : AppColors.textSecondary}
          />
        </Pressable>
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {product.name}
        </Text>

        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatPriceVND(product.price)}</Text>
          {hasDiscount ? (
            <Text style={styles.originalPrice}>{formatPriceVND(product.original_price)}</Text>
          ) : null}
        </View>

        <View style={styles.metaRow}>
          {hasStats ? (
            <>
              {product.rating_average > 0 ? (
                <Text style={styles.rating}>★ {product.rating_average.toFixed(1)}</Text>
              ) : null}
              {product.rating_average > 0 && product.quantity_sold > 0 ? (
                <Text style={styles.metaDivider}>|</Text>
              ) : null}
              {product.quantity_sold > 0 ? (
                <Text style={styles.sold} numberOfLines={1}>
                  {formatSoldCount(product.quantity_sold)}
                </Text>
              ) : null}
            </>
          ) : (
            <Text style={styles.newLabel}>Sản phẩm mới</Text>
          )}
        </View>

        {primaryBadge ? (
          <View style={styles.badgePill}>
            <Text style={styles.badgeText} numberOfLines={1}>
              {primaryBadge}
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: AppColors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: AppColors.border,
    overflow: 'hidden',
  },
  gridCard: {
    flex: 1,
  },
  horizontalCard: {
    width: 162,
  },
  pressed: {
    opacity: 0.9,
  },
  imageWrapper: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#F0F2F5',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    backgroundColor: AppColors.dealRed,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
  discountText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  heartButton: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  heartPressed: {
    transform: [{ scale: 0.92 }],
  },
  content: {
    padding: Spacing.sm,
    gap: 5,
  },
  title: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    color: AppColors.textPrimary,
    minHeight: 36,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 4,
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
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 16,
  },
  rating: {
    fontSize: 11,
    fontWeight: '600',
    color: AppColors.textPrimary,
  },
  metaDivider: {
    marginHorizontal: 4,
    fontSize: 10,
    color: AppColors.border,
  },
  sold: {
    fontSize: 11,
    color: AppColors.textSecondary,
    flexShrink: 1,
  },
  newLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: AppColors.primary,
  },
  badgePill: {
    alignSelf: 'flex-start',
    backgroundColor: AppColors.primaryLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 2,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: AppColors.primary,
  },
});
