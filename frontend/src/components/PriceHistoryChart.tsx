import { StyleSheet, Text, View } from 'react-native';

import { AppColors, Radius, Spacing } from '@/constants/appTheme';
import type { PricePoint } from '@/types/product';
import { formatPriceVND } from '@/utils/format';

interface PriceHistoryChartProps {
  history: PricePoint[];
  currentPrice: number;
  originalPrice?: number;
}

function formatCompactPrice(price: number): string {
  if (price >= 1_000_000) {
    const millions = price / 1_000_000;
    return `${millions.toFixed(millions % 1 === 0 ? 0 : 2).replace('.', ',')}tr`;
  }
  return `${Math.round(price / 1000)}k`;
}

function formatShortDate(dateString: string): string {
  const parts = dateString.split('-');
  if (parts.length !== 3) return dateString;
  return `${parts[2]}/${parts[1]}`;
}

export function PriceHistoryChart({
  history,
  currentPrice,
  originalPrice,
}: PriceHistoryChartProps) {
  const isSinglePoint = history.length <= 1;

  if (isSinglePoint) {
    const listPrice =
      typeof originalPrice === 'number' && originalPrice > 0 ? originalPrice : currentPrice;
    const savings = Math.max(0, listPrice - currentPrice);
    const hasDiscount = savings > 0;
    const crawlLabel = history[0]?.date ? formatShortDate(history[0].date) : 'Hiện tại';
    const maxPrice = Math.max(listPrice, currentPrice);
    const ratio = maxPrice > 0 ? currentPrice / maxPrice : 1;
    const currentBarHeight = Math.max(36, Math.round(ratio * 108));

    return (
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>So sánh giá hiện tại</Text>
          {hasDiscount ? (
            <View style={styles.lowestBadge}>
              <Text style={styles.lowestBadgeText}>Đang giảm giá</Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.insightText}>
          {hasDiscount ? (
            <>
              Rẻ hơn giá niêm yết{' '}
              <Text style={styles.insightHighlight}>{formatPriceVND(savings)}</Text>. Biểu đồ lịch
              sử nhiều ngày sẽ tự động hiển thị sau các lần cào tiếp theo.
            </>
          ) : (
            'Giá hiện tại bằng giá niêm yết. Biểu đồ lịch sử nhiều ngày sẽ tự động hiển thị sau các lần cào tiếp theo.'
          )}
        </Text>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Giá niêm yết</Text>
            <Text style={styles.statValue}>{formatPriceVND(listPrice)}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Giá bán ({crawlLabel})</Text>
            <Text style={[styles.statValue, hasDiscount && styles.statLowest]}>
              {formatPriceVND(currentPrice)}
            </Text>
          </View>
        </View>

        <View style={styles.compareChartArea}>
          <View style={styles.compareColumn}>
            <Text style={styles.barPrice}>{formatCompactPrice(listPrice)}</Text>
            <View style={styles.barTrack}>
              <View style={[styles.compareBar, styles.barDefault, { height: 108 }]} />
            </View>
            <Text style={styles.barDate}>Giá niêm yết</Text>
          </View>

          <View style={styles.compareColumn}>
            <Text style={[styles.barPrice, hasDiscount && styles.barPriceLowest]}>
              {formatCompactPrice(currentPrice)}
            </Text>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.compareBar,
                  hasDiscount ? styles.barLowest : styles.barDefault,
                  { height: currentBarHeight },
                ]}
              />
            </View>
            <Text style={styles.barDate}>Hiện tại ({crawlLabel})</Text>
          </View>
        </View>
      </View>
    );
  }

  const prices = history.map((point) => point.price);
  const minPrice = Math.min(...prices, currentPrice);
  const maxPrice = Math.max(...prices, currentPrice);
  const isLowestPrice = currentPrice <= minPrice;
  const savingsFromPeak = Math.max(0, maxPrice - currentPrice);
  const spread = maxPrice - minPrice;

  const MAX_BAR_HEIGHT = 108;
  const MIN_BAR_HEIGHT = 28;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Biểu đồ biến động giá</Text>
        {isLowestPrice ? (
          <View style={styles.lowestBadge}>
            <Text style={styles.lowestBadgeText}>Đang ở giá thấp nhất</Text>
          </View>
        ) : null}
      </View>

      {savingsFromPeak > 0 ? (
        <Text style={styles.insightText}>
          Tiết kiệm <Text style={styles.insightHighlight}>{formatPriceVND(savingsFromPeak)}</Text> so
          với mức giá cao nhất gần đây.
        </Text>
      ) : (
        <Text style={styles.insightText}>Giá hiện tại đang ổn định trong giai đoạn gần đây.</Text>
      )}

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Cao nhất</Text>
          <Text style={styles.statValue}>{formatPriceVND(maxPrice)}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Thấp nhất</Text>
          <Text style={[styles.statValue, styles.statLowest]}>{formatPriceVND(minPrice)}</Text>
        </View>
      </View>

      <View style={styles.chartArea}>
        {history.map((point) => {
          const ratio = spread === 0 ? 0.65 : (point.price - minPrice) / spread;
          const barHeight = MIN_BAR_HEIGHT + ratio * (MAX_BAR_HEIGHT - MIN_BAR_HEIGHT);
          const isPointLowest = point.price === minPrice;

          return (
            <View key={point.date} style={styles.barColumn}>
              <Text style={[styles.barPrice, isPointLowest && styles.barPriceLowest]}>
                {formatCompactPrice(point.price)}
              </Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.bar,
                    { height: barHeight },
                    isPointLowest ? styles.barLowest : styles.barDefault,
                  ]}
                />
              </View>
              <Text style={styles.barDate}>{formatShortDate(point.date)}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: AppColors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  lowestBadge: {
    backgroundColor: '#E6F7EE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  lowestBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: AppColors.successGreen,
  },
  insightText: {
    marginTop: 6,
    fontSize: 13,
    color: AppColors.textSecondary,
    lineHeight: 19,
  },
  insightHighlight: {
    fontWeight: '700',
    color: AppColors.successGreen,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.md,
    backgroundColor: AppColors.background,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: AppColors.border,
  },
  statLabel: {
    fontSize: 11,
    color: AppColors.textSecondary,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.textPrimary,
    marginTop: 2,
  },
  statLowest: {
    color: AppColors.successGreen,
  },
  chartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: Spacing.lg,
    paddingTop: Spacing.xs,
    gap: Spacing.xs,
  },
  compareChartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-evenly',
    marginTop: Spacing.lg,
    paddingTop: Spacing.xs,
    gap: Spacing.xl,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
  },
  compareColumn: {
    flex: 1,
    alignItems: 'center',
  },
  barPrice: {
    fontSize: 10,
    fontWeight: '600',
    color: AppColors.textSecondary,
    marginBottom: 4,
  },
  barPriceLowest: {
    color: AppColors.successGreen,
    fontWeight: '700',
  },
  barTrack: {
    width: '100%',
    height: 112,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    width: '68%',
    maxWidth: 36,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  compareBar: {
    width: '55%',
    maxWidth: 68,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  barDefault: {
    backgroundColor: '#B8DEFF',
  },
  barLowest: {
    backgroundColor: AppColors.successGreen,
  },
  barDate: {
    fontSize: 11,
    color: AppColors.textSecondary,
    marginTop: 6,
  },
});
