import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FRONTEND_DIR = path.resolve(__dirname, '..');
const SOURCE_DIR = path.resolve(FRONTEND_DIR, '..', 'Data', 'Products', 'Json');
const OUTPUT_FILE = path.resolve(FRONTEND_DIR, 'src', 'data', 'tikiCatalog.json');
const MAX_PER_CATEGORY = 25;

function toFiniteNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function formatDateVi(isoString) {
  if (!isoString || typeof isoString !== 'string') return 'Chưa rõ';
  const datePart = isoString.slice(0, 10);
  const parts = datePart.split('-');
  if (parts.length !== 3) return datePart;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function deriveBadges({ discountRate, quantitySold, ratingAverage, reviewCount }) {
  const badges = [];
  if (discountRate >= 40) badges.push('Deal sốc');
  if (quantitySold >= 500) badges.push('Bán chạy');
  if (ratingAverage >= 4.8 && reviewCount >= 10) badges.push('Đánh giá cao');
  if (badges.length === 0) badges.push('Chính hãng');
  return badges.slice(0, 3);
}

function extractThumbnailUrl(raw) {
  if (typeof raw?.thumbnail_url === 'string' && raw.thumbnail_url.trim()) {
    return raw.thumbnail_url.trim();
  }
  if (typeof raw?.image_url === 'string' && raw.image_url.trim()) {
    return raw.image_url.trim();
  }
  if (Array.isArray(raw?.images) && raw.images.length > 0 && typeof raw.images[0] === 'string') {
    return raw.images[0].trim();
  }
  return '';
}

function normalizeProduct(raw) {
  const id = String(raw._id ?? raw.id ?? '').trim();
  const name = String(raw.name ?? '').trim();
  if (!id || !name) return null;

  const currentPrice = Math.max(0, Math.round(toFiniteNumber(raw.price?.current ?? raw.price, 0)));
  const originalRaw = Math.max(0, Math.round(toFiniteNumber(raw.price?.original ?? raw.original_price, currentPrice)));
  const originalPrice = originalRaw >= currentPrice ? originalRaw : currentPrice;

  let discountRate = toFiniteNumber(raw.price?.discount_rate ?? raw.discount_rate, 0);
  if (discountRate <= 0 && originalPrice > currentPrice && originalPrice > 0) {
    discountRate = ((originalPrice - currentPrice) / originalPrice) * 100;
  }
  discountRate = Math.max(0, Math.min(99, Math.round(discountRate)));

  const ratingAverage = Math.max(0, Math.min(5, toFiniteNumber(raw.rating?.average ?? raw.rating_average, 0)));
  const reviewCount = Math.max(0, Math.round(toFiniteNumber(raw.rating?.count ?? raw.review_count, 0)));
  const quantitySold = Math.max(0, Math.round(toFiniteNumber(raw.quantity_sold, 0)));

  const categoryId = String(raw.category?.id ?? raw.category_id ?? 'khac');
  const categoryName = String(raw.category?.name ?? raw.category_name ?? 'Sách Tiki').trim();
  const url = String(raw.url ?? 'https://tiki.vn/').trim() || 'https://tiki.vn/';
  const crawledAt = typeof raw.crawled_at === 'string' ? raw.crawled_at : new Date().toISOString();
  const crawlDate = crawledAt.slice(0, 10);

  const thumbnailUrl = extractThumbnailUrl(raw);
  const images = thumbnailUrl ? [thumbnailUrl] : [];
  const badges = deriveBadges({ discountRate, quantitySold, ratingAverage, reviewCount });

  return {
    id,
    name,
    price: currentPrice,
    original_price: originalPrice,
    discount_rate: discountRate,
    thumbnail_url: thumbnailUrl,
    images,
    rating_average: Number(ratingAverage.toFixed(1)),
    review_count: reviewCount,
    quantity_sold: quantitySold,
    category_id: categoryId,
    category_name: categoryName,
    badges,
    product_url: url,
    short_description: `Thuộc thể loại ${categoryName} trên Tiki${quantitySold > 0 ? ` • Đã bán ${quantitySold.toLocaleString('vi-VN')}` : ''}.`,
    description: `Dữ liệu được tổng hợp trực tiếp từ Tiki (cập nhật ngày ${formatDateVi(crawledAt)}). Bấm "Mua trên Tiki" để xem chi tiết đầy đủ, đánh giá thực tế và ảnh bìa gốc trên trang sản phẩm.`,
    specifications: [
      { name: 'Thể loại', value: categoryName },
      { name: 'Mã sản phẩm Tiki', value: id },
      { name: 'Nguồn dữ liệu', value: 'Tiki' },
      { name: 'Ngày cập nhật', value: formatDateVi(crawledAt) },
    ],
    seller: {
      name: 'Tiki.vn',
      is_official: true,
    },
    price_history: [{ date: crawlDate, price: currentPrice }],
    crawled_at: crawledAt,
  };
}

function scoreProduct(product) {
  // Prioritize real deals with discount > 0 and strong sales / review signals.
  const dealBonus = product.discount_rate > 0 ? 1000 : 0;
  const discountScore = product.discount_rate * 25;
  const salesScore = Math.min(product.quantity_sold, 5000) * 0.4;
  const ratingScore = product.rating_average * 40 + Math.min(product.review_count, 500) * 0.8;
  return dealBonus + discountScore + salesScore + ratingScore;
}

function main() {
  if (!fs.existsSync(SOURCE_DIR)) {
    throw new Error(`Source directory not found: ${SOURCE_DIR}`);
  }

  const files = fs
    .readdirSync(SOURCE_DIR)
    .filter((file) => /^category_.*\.json$/i.test(file))
    .sort();

  if (files.length === 0) {
    throw new Error(`No category_*.json files found in: ${SOURCE_DIR}`);
  }

  const globalSeenIds = new Set();
  const categories = [];
  const selectedProducts = [];

  for (const file of files) {
    const filePath = path.join(SOURCE_DIR, file);
    const rawContent = fs.readFileSync(filePath, 'utf8');
    const records = JSON.parse(rawContent);

    if (!Array.isArray(records)) {
      throw new Error(`Expected JSON array in ${file}`);
    }

    const catUniqueMap = new Map();
    for (const raw of records) {
      const normalized = normalizeProduct(raw);
      if (!normalized) continue;

      if (!catUniqueMap.has(normalized.id)) {
        catUniqueMap.set(normalized.id, normalized);
      }
      globalSeenIds.add(normalized.id);
    }

    const allCategoryProducts = Array.from(catUniqueMap.values());
    if (allCategoryProducts.length === 0) continue;

    // Sort by deal + sales value, pick top MAX_PER_CATEGORY unique products across catalog.
    const ranked = [...allCategoryProducts].sort((a, b) => scoreProduct(b) - scoreProduct(a));
    const picked = [];
    for (const item of ranked) {
      if (picked.length >= MAX_PER_CATEGORY) break;
      if (selectedProducts.some((p) => p.id === item.id)) continue;
      picked.push(item);
      selectedProducts.push(item);
    }

    const sample = allCategoryProducts[0];
    categories.push({
      id: sample.category_id,
      name: sample.category_name,
      icon: 'book',
      product_count: picked.length,
      total_count: allCategoryProducts.length,
    });
  }

  categories.sort((a, b) => b.total_count - a.total_count);

  const catalog = {
    generated_at: new Date().toISOString(),
    total_raw_products: globalSeenIds.size,
    categories,
    products: selectedProducts,
  };

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(catalog, null, 2), 'utf8');

  const sizeKB = (fs.statSync(OUTPUT_FILE).size / 1024).toFixed(1);
  console.log(`Processed ${files.length} files.`);
  console.log(`Total unique raw products: ${globalSeenIds.size}`);
  console.log(`Categories: ${categories.length}`);
  console.log(`Bundled products: ${selectedProducts.length} (max ${MAX_PER_CATEGORY}/category)`);
  console.log(`Output: ${OUTPUT_FILE} (${sizeKB} KB)`);
}

main();
