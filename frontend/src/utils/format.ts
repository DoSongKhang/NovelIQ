export function formatPriceVND(price: number): string {
  const safePrice = Number.isFinite(price) ? Math.round(price) : 0;
  return `${safePrice.toLocaleString('vi-VN')}₫`;
}

export function formatSoldCount(count: number): string {
  if (!Number.isFinite(count) || count <= 0) {
    return 'Mới mở bán';
  }
  if (count >= 1000) {
    const formatted = (count / 1000).toFixed(count >= 10000 ? 0 : 1).replace('.', ',');
    return `Đã bán ${formatted}k`;
  }
  return `Đã bán ${count}`;
}

export function formatDiscount(rate: number): string {
  if (!Number.isFinite(rate) || rate <= 0) {
    return '';
  }
  return `-${Math.round(rate)}%`;
}
