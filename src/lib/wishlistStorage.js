const WISHLIST_STORAGE_KEY = 'baku_trade_wishlist_v1';

export const loadWishlist = () => {
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveWishlist = (items) => {
  try {
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or private mode errors
  }
  return items;
};

export const toggleWishlistItem = (currentItems, product) => {
  if (!product || !product.id) return currentItems;
  const exists = currentItems.some((item) => item.id === product.id);
  const nextItems = exists
    ? currentItems.filter((item) => item.id !== product.id)
    : [product, ...currentItems];
  return saveWishlist(nextItems);
};

export const removeWishlistItem = (currentItems, productId) => {
  const nextItems = currentItems.filter((item) => item.id !== productId);
  return saveWishlist(nextItems);
};

export const clearWishlistStorage = () => {
  try {
    window.localStorage.removeItem(WISHLIST_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return [];
};
