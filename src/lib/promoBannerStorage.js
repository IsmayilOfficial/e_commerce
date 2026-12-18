const PROMO_DISMISSED_KEY = 'baku_trade_promo_banner_v1';
const PROMO_END_KEY = 'baku_trade_promo_end_v1';

// Default seasonal offer duration: 2 days, 14 hours, 35 minutes
const DEFAULT_DURATION_MS = ((2 * 24 + 14) * 60 + 35) * 60 * 1000;

export const PROMO_CODE = 'WINTER20';
export const PROMO_HEIGHT = 38;

export const isPromoDismissed = () => {
  try {
    return window.localStorage.getItem(PROMO_DISMISSED_KEY) === 'dismissed';
  } catch {
    return false;
  }
};

export const dismissPromoBanner = () => {
  try {
    window.localStorage.setItem(PROMO_DISMISSED_KEY, 'dismissed');
  } catch {
    // Ignore storage errors in restricted environments
  }
};

export const getPromoEndTime = () => {
  const now = Date.now();
  try {
    const raw = window.localStorage.getItem(PROMO_END_KEY);
    if (raw) {
      const parsed = Number(raw);
      if (!Number.isNaN(parsed) && parsed > now) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors
  }

  const nextEnd = now + DEFAULT_DURATION_MS;
  try {
    window.localStorage.setItem(PROMO_END_KEY, String(nextEnd));
  } catch {
    // Ignore storage write errors
  }
  return nextEnd;
};

export const getTimeRemaining = (endTime) => {
  const diff = Math.max(0, endTime - Date.now());
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    total: diff,
    days,
    hours,
    minutes,
    seconds,
  };
};
