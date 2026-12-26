import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/EmptyState';
import { ProductCard } from '@/components/ProductCard';
import { AppColors, Radius, Spacing } from '@/constants/appTheme';
import { searchProducts } from '@/services/productService';
import type { Product, ProductSortOption } from '@/types/product';

const QUICK_KEYWORDS = ['Tiểu thuyết', 'Trinh thám', 'Light novel', 'Kiếm hiệp', 'Ngôn tình'];

const SORT_OPTIONS: { key: ProductSortOption; label: string }[] = [
  { key: 'popular', label: 'Phổ biến' },
  { key: 'best_selling', label: 'Bán chạy' },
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

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<ProductSortOption>('popular');
  const [results, setResults] = useState<Product[]>([]);
  const [visibleCount, setVisibleCount] = useState(20);

  useEffect(() => {
    setVisibleCount(20);
    void searchProducts({ query, sortBy }).then(setResults);
  }, [query, sortBy]);

  const visibleResults = results.slice(0, visibleCount);
  const rows = chunkRows(visibleResults);
  const remainingCount = Math.max(0, results.length - visibleCount);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <View style={styles.searchRow}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={8}
            style={styles.backButton}
            accessibilityLabel="Quay lại">
            <SymbolView
              name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
              size={22}
              tintColor={AppColors.textPrimary}
            />
          </Pressable>

          <View style={styles.inputBox}>
            <SymbolView
              name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
              size={18}
              tintColor={AppColors.textSecondary}
            />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Tìm sản phẩm trên TikiDeal..."
              placeholderTextColor={AppColors.textMuted}
              autoFocus
              returnKeyType="search"
              style={styles.input}
            />
            {query.length > 0 ? (
              <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityLabel="Xóa từ khóa">
                <SymbolView
                  name={{ ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' }}
                  size={18}
                  tintColor={AppColors.textMuted}
                />
              </Pressable>
            ) : null}
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sortRow}>
          {SORT_OPTIONS.map((option) => {
            const active = option.key === sortBy;
            return (
              <Pressable
                key={option.key}
                onPress={() => setSortBy(option.key)}
                style={[styles.sortChip, active && styles.sortChipActive]}>
                <Text style={[styles.sortChipText, active && styles.sortChipTextActive]}>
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
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {query.trim().length === 0 ? (
          <View style={styles.suggestionsSection}>
            <Text style={styles.suggestionsTitle}>Từ khóa gợi ý</Text>
            <View style={styles.suggestionsWrap}>
              {QUICK_KEYWORDS.map((keyword) => (
                <Pressable
                  key={keyword}
                  onPress={() => setQuery(keyword)}
                  style={styles.keywordChip}>
                  <Text style={styles.keywordText}>{keyword}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        <Text style={styles.resultCount}>
          {results.length} kết quả{query.trim() ? ` cho "${query.trim()}"` : ''}
        </Text>

        {results.length === 0 ? (
          <EmptyState
            title="Không tìm thấy sản phẩm"
            description="Thử nhập từ khóa ngắn hơn hoặc chọn một trong các từ khóa gợi ý."
            actionLabel="Xóa từ khóa"
            onActionPress={() => setQuery('')}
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
                  Xem thêm (+{Math.min(20, remainingCount)} kết quả)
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
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
    gap: Spacing.sm,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: AppColors.background,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 42,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: AppColors.textPrimary,
    paddingVertical: 0,
  },
  sortRow: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  sortChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    backgroundColor: AppColors.background,
  },
  sortChipActive: {
    backgroundColor: AppColors.primaryLight,
  },
  sortChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: AppColors.textSecondary,
  },
  sortChipTextActive: {
    color: AppColors.primary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
    gap: Spacing.md,
  },
  suggestionsSection: {
    gap: Spacing.sm,
  },
  suggestionsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  suggestionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  keywordChip: {
    backgroundColor: AppColors.surface,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.pill,
  },
  keywordText: {
    fontSize: 13,
    color: AppColors.textPrimary,
    fontWeight: '500',
  },
  resultCount: {
    fontSize: 13,
    fontWeight: '600',
    color: AppColors.textSecondary,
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
