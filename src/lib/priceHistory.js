const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const hashString = (input = '') => {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

export const getRawProductPrice = (product) => {
  if (product && product.price && typeof product.price.raw === 'number') {
    return product.price.raw;
  }
  if (product && product.price && product.price.formatted) {
    const parsed = parseFloat(String(product.price.formatted).replace(/[^0-9.]/g, ''));
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
};

// Deterministic seasonal discount curves per product so each catalog item
// exhibits realistic 12-month price movement and markdown behavior.
const CURVE_PATTERNS = [
  [1.0, 1.0, 0.96, 0.96, 0.92, 0.95, 0.89, 0.86, 0.9, 0.84, 0.82, 0.81],
  [1.0, 0.98, 0.98, 0.93, 0.9, 0.92, 0.88, 0.88, 0.85, 0.87, 0.84, 0.85],
  [1.0, 1.0, 0.95, 0.91, 0.94, 0.94, 0.89, 0.85, 0.83, 0.86, 0.8, 0.82],
  [1.0, 0.97, 0.97, 0.95, 0.92, 0.89, 0.91, 0.88, 0.86, 0.82, 0.84, 0.83],
  [1.0, 1.0, 0.98, 0.94, 0.9, 0.87, 0.89, 0.91, 0.85, 0.81, 0.79, 0.78],
  [1.0, 0.96, 0.93, 0.95, 0.91, 0.88, 0.86, 0.84, 0.88, 0.83, 0.81, 0.8],
];

export const getProductPriceHistory = (product, monthsCount = 6) => {
  const currentPrice = getRawProductPrice(product);
  if (!product || currentPrice <= 0) {
    return {
      points: [],
      currentPrice: 0,
      retailPrice: 0,
      discountPercent: 0,
      currentSavings: 0,
      periodLow: 0,
      periodHigh: 0,
      averagePrice: 0,
    };
  }

  const seed = hashString(`${product.id || ''}:${product.sku || ''}:${product.name || ''}`);
  const pattern = CURVE_PATTERNS[seed % CURVE_PATTERNS.length];
  const currentRatio = pattern[pattern.length - 1];

  // Anchor original retail price cleanly above current price
  const rawRetail = currentPrice / currentRatio;
  const retailPrice =
    rawRetail >= 100
      ? Math.ceil(rawRetail / 5) * 5
      : Math.ceil(rawRetail);

  const now = new Date();
  const totalPoints = 12;

  const fullSeries = pattern.map((ratio, index) => {
    const monthsAgo = totalPoints - 1 - index;
    const date = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
    const monthLabel = MONTH_NAMES[date.getMonth()];
    const fullMonth = `${monthLabel} ${date.getFullYear()}`;

    const isLatest = index === totalPoints - 1;
    const rawPointPrice = isLatest ? currentPrice : Number((retailPrice * ratio).toFixed(2));
    const boundedPrice = Math.min(retailPrice, Math.max(1, rawPointPrice));
    const savings = Math.max(0, Number((retailPrice - boundedPrice).toFixed(2)));
    const discountPct =
      retailPrice > 0 ? Math.max(0, Math.round(((retailPrice - boundedPrice) / retailPrice) * 100)) : 0;

    return {
      month: monthLabel,
      fullMonth,
      price: boundedPrice,
      retailPrice,
      discountPct,
      savings,
    };
  });

  const slicedCount = Math.min(totalPoints, Math.max(3, monthsCount));
  const points = fullSeries.slice(totalPoints - slicedCount);

  const prices = points.map((p) => p.price);
  const periodLow = Math.min(...prices);
  const periodHigh = Math.max(...prices);
  const averagePrice = Number(
    (prices.reduce((sum, val) => sum + val, 0) / prices.length).toFixed(2)
  );
  const currentSavings = Math.max(0, Number((retailPrice - currentPrice).toFixed(2)));
  const discountPercent =
    retailPrice > 0 ? Math.max(0, Math.round(((retailPrice - currentPrice) / retailPrice) * 100)) : 0;

  return {
    points,
    currentPrice,
    retailPrice,
    discountPercent,
    currentSavings,
    periodLow,
    periodHigh,
    averagePrice,
  };
};

export const buildCatalogTrendData = (products = []) =>
  products
    .map((product) => {
      const stats = getProductPriceHistory(product, 6);
      const rawName = product.name || 'Item';
      const shortName = rawName.length > 16 ? `${rawName.slice(0, 15).trim()}…` : rawName;
      return {
        id: product.id,
        shortName,
        fullName: rawName,
        category:
          product.categories && product.categories.length > 0
            ? product.categories[0].name
            : 'Collection',
        currentPrice: stats.currentPrice,
        retailPrice: stats.retailPrice,
        discountPercent: stats.discountPercent,
        savings: stats.currentSavings,
        periodLow: stats.periodLow,
        product,
      };
    })
    .filter((entry) => entry.currentPrice > 0);
