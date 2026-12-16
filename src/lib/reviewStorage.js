const REVIEWS_STORAGE_KEY = 'baku_trade_reviews_v1';

const SEED_REVIEWS = {
  prod_1: [
    {
      id: 'seed_1',
      productId: 'prod_1',
      author: 'Rashad M.',
      rating: 5,
      comment: 'Breathable upper and responsive cushioning even after 10km road runs.',
      createdAt: '2026-12-08T10:15:00.000Z',
    },
    {
      id: 'seed_2',
      productId: 'prod_1',
      author: 'Elena V.',
      rating: 4,
      comment: 'True to size with a clean slate colorway that pairs easily with everyday wear.',
      createdAt: '2026-12-11T16:40:00.000Z',
    },
  ],
  prod_2: [
    {
      id: 'seed_3',
      productId: 'prod_2',
      author: 'David T.',
      rating: 5,
      comment: 'Noise cancellation cuts out office chatter completely and the headband feels solid.',
      createdAt: '2026-12-09T13:20:00.000Z',
    },
  ],
  prod_3: [
    {
      id: 'seed_4',
      productId: 'prod_3',
      author: 'Nigar A.',
      rating: 5,
      comment: 'Holds my 15-inch laptop and camera cube without losing its structured shape.',
      createdAt: '2026-12-05T09:10:00.000Z',
    },
  ],
  prod_4: [
    {
      id: 'seed_5',
      productId: 'prod_4',
      author: 'Tariq S.',
      rating: 5,
      comment: 'The brushed 38mm bezel sits comfortably under a cuff and keeps accurate time.',
      createdAt: '2026-12-07T18:05:00.000Z',
    },
  ],
  prod_5: [
    {
      id: 'seed_6',
      productId: 'prod_5',
      author: 'Claire B.',
      rating: 4,
      comment: 'Heavy drape and warm merino weave. Works well as a light jacket over tees.',
      createdAt: '2026-12-12T11:30:00.000Z',
    },
  ],
};

const loadAllReviewsMap = () => {
  try {
    const raw = window.localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(SEED_REVIEWS));
      return { ...SEED_REVIEWS };
    }
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : { ...SEED_REVIEWS };
  } catch {
    return { ...SEED_REVIEWS };
  }
};

export const loadReviewsForProduct = (productId) => {
  if (!productId) return [];
  const map = loadAllReviewsMap();
  const list = Array.isArray(map[productId]) ? map[productId] : [];
  return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

export const addProductReview = (productId, { author, rating, comment }) => {
  if (!productId) return [];
  const map = loadAllReviewsMap();
  const existing = Array.isArray(map[productId]) ? map[productId] : [];
  const newReview = {
    id: `rev_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    productId,
    author: author.trim(),
    rating: Math.min(5, Math.max(1, Number(rating) || 5)),
    comment: comment.trim(),
    createdAt: new Date().toISOString(),
  };
  const updatedList = [newReview, ...existing];
  const nextMap = { ...map, [productId]: updatedList };
  try {
    window.localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(nextMap));
  } catch {
    // Ignore storage quota or private mode errors
  }
  return updatedList;
};

export const getReviewSummary = (reviews = []) => {
  if (!reviews.length) {
    return { average: 0, count: 0 };
  }
  const total = reviews.reduce((sum, item) => sum + (Number(item.rating) || 0), 0);
  return {
    average: Number((total / reviews.length).toFixed(1)),
    count: reviews.length,
  };
};
