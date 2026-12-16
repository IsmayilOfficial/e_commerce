const RECENTLY_VIEWED_STORAGE_KEY = 'baku_trade_recently_viewed_v1';
const MAX_RECENTLY_VIEWED = 8;

export const loadRecentlyViewed = () => {
  try {
    const raw = window.localStorage.getItem(RECENTLY_VIEWED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry) => entry && typeof entry.id === 'string' && entry.id.trim() !== '')
      .slice(0, MAX_RECENTLY_VIEWED);
  } catch {
    return [];
  }
};

export const recordRecentlyViewed = (product) => {
  if (!product || !product.id) return loadRecentlyViewed();
  const existing = loadRecentlyViewed();
  const filtered = existing.filter((entry) => entry.id !== product.id);
  const next = [
    { id: product.id, viewedAt: new Date().toISOString() },
    ...filtered,
  ].slice(0, MAX_RECENTLY_VIEWED);

  try {
    window.localStorage.setItem(RECENTLY_VIEWED_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private mode errors
  }

  return next;
};

export const clearRecentlyViewed = () => {
  try {
    window.localStorage.removeItem(RECENTLY_VIEWED_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return [];
};
