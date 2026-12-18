const PROMO_STORAGE_KEY = 'baku_trade_applied_promo_v1';

const AVAILABLE_PROMOS = {
  WINTER20: {
    code: 'WINTER20',
    percent: 20,
    label: 'Seasonal Sale (20% off)',
  },
};

export const formatCurrency = (amount) => {
  const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  return {
    raw: Number(safe.toFixed(2)),
    formatted: safe.toFixed(2),
    formatted_with_symbol: `$${safe.toFixed(2)}`,
  };
};

export const validatePromoCode = (input) => {
  const normalized = String(input || '').trim().toUpperCase();
  if (!normalized) {
    return { valid: false, error: 'Enter a promo code to apply.' };
  }
  const promo = AVAILABLE_PROMOS[normalized];
  if (!promo) {
    return { valid: false, error: 'Code not recognized. Try WINTER20.' };
  }
  return { valid: true, promo };
};

export const loadAppliedPromo = () => {
  try {
    const raw = window.localStorage.getItem(PROMO_STORAGE_KEY);
    if (!raw) return null;
    const normalized = raw.trim().toUpperCase();
    return AVAILABLE_PROMOS[normalized] || null;
  } catch {
    return null;
  }
};

export const saveAppliedPromo = (promo) => {
  try {
    if (promo && promo.code) {
      window.localStorage.setItem(PROMO_STORAGE_KEY, promo.code);
    } else {
      window.localStorage.removeItem(PROMO_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
};

export const clearAppliedPromo = () => {
  saveAppliedPromo(null);
  return null;
};

export const calculateOrderTotals = ({
  subtotalRaw = 0,
  shippingRaw = 0,
  promo = null,
}) => {
  const safeSubtotal = Math.max(0, Number(subtotalRaw) || 0);
  const safeShipping = Math.max(0, Number(shippingRaw) || 0);
  const discountPercent = promo && promo.percent ? promo.percent : 0;
  const discountRaw = Number(((safeSubtotal * discountPercent) / 100).toFixed(2));
  const discountedSubtotal = Math.max(0, Number((safeSubtotal - discountRaw).toFixed(2)));
  const totalRaw = Number((discountedSubtotal + safeShipping).toFixed(2));

  return {
    subtotal: formatCurrency(safeSubtotal),
    discount: formatCurrency(discountRaw),
    shipping: formatCurrency(safeShipping),
    total: formatCurrency(totalRaw),
    discountPercent,
  };
};
