const REVIEWS_STORAGE_KEY = 'baku_trade_reviews_v1';
const HELPFUL_VOTES_KEY = 'baku_trade_reviews_helpful_v1';

const SEED_REVIEWS = {
  prod_1: [
    {
      id: 'seed_1',
      productId: 'prod_1',
      author: 'Rashad M.',
      rating: 5,
      title: 'Great daily trainer',
      comment: 'Breathable upper and responsive cushioning even after 10km road runs.',
      helpfulCount: 4,
      createdAt: '2026-12-08T10:15:00.000Z',
    },
    {
      id: 'seed_2',
      productId: 'prod_1',
      author: 'Elena V.',
      rating: 4,
      title: 'Clean everyday fit',
      comment: 'True to size with a clean slate colorway that pairs easily with everyday wear.',
      helpfulCount: 2,
      createdAt: '2026-12-11T16:40:00.000Z',
    },
  ],
  prod_2: [
    {
      id: 'seed_3',
      productId: 'prod_2',
      author: 'David T.',
      rating: 5,
      title: 'Focused listening anywhere',
      comment: 'Noise cancellation cuts out office chatter completely and the headband feels solid.',
      helpfulCount: 5,
      createdAt: '2026-12-09T13:20:00.000Z',
    },
  ],
  prod_3: [
    {
      id: 'seed_4',
      productId: 'prod_3',
      author: 'Nigar A.',
      rating: 5,
      title: 'Structured and roomy',
      comment: 'Holds my 15-inch laptop and camera cube without losing its structured shape.',
      helpfulCount: 3,
      createdAt: '2026-12-05T09:10:00.000Z',
    },
  ],
  prod_4: [
    {
      id: 'seed_5',
      productId: 'prod_4',
      author: 'Tariq S.',
      rating: 5,
      title: 'Refined proportions',
      comment: 'The brushed 38mm bezel sits comfortably under a cuff and keeps accurate time.',
      helpfulCount: 3,
      createdAt: '2026-12-07T18:05:00.000Z',
    },
  ],
  prod_5: [
    {
      id: 'seed_6',
      productId: 'prod_5',
      author: 'Claire B.',
      rating: 4,
      title: 'Warm layering piece',
      comment: 'Heavy drape and warm merino weave. Works well as a light jacket over tees.',
      helpfulCount: 1,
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

const saveAllReviewsMap = (nextMap) => {
  try {
    window.localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(nextMap));
  } catch {
    // Ignore storage quota or private mode errors
  }
};

export const loadHelpfulVotes = () => {
  try {
    const raw = window.localStorage.getItem(HELPFUL_VOTES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

const saveHelpfulVotes = (votes) => {
  try {
    window.localStorage.setItem(HELPFUL_VOTES_KEY, JSON.stringify(votes));
  } catch {
    // Ignore storage errors
  }
};

const sortByNewest = (list) =>
  [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

export const loadReviewsForProduct = (productId) => {
  if (!productId) return [];
  const map = loadAllReviewsMap();
  const list = Array.isArray(map[productId]) ? map[productId] : [];
  return sortByNewest(list);
};

export const addProductReview = (productId, { author, rating, title = '', comment }) => {
  if (!productId) return [];
  const map = loadAllReviewsMap();
  const existing = Array.isArray(map[productId]) ? map[productId] : [];
  const newReview = {
    id: `rev_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    productId,
    author: author.trim(),
    rating: Math.min(5, Math.max(1, Number(rating) || 5)),
    title: title ? title.trim() : '',
    comment: comment.trim(),
    helpfulCount: 0,
    isUserReview: true,
    createdAt: new Date().toISOString(),
  };
  const updatedList = sortByNewest([newReview, ...existing]);
  saveAllReviewsMap({ ...map, [productId]: updatedList });
  return updatedList;
};

export const deleteProductReview = (productId, reviewId) => {
  if (!productId || !reviewId) return [];
  const map = loadAllReviewsMap();
  const existing = Array.isArray(map[productId]) ? map[productId] : [];
  const updatedList = sortByNewest(existing.filter((item) => item.id !== reviewId));
  saveAllReviewsMap({ ...map, [productId]: updatedList });

  const votes = loadHelpfulVotes();
  if (votes[reviewId]) {
    const nextVotes = { ...votes };
    delete nextVotes[reviewId];
    saveHelpfulVotes(nextVotes);
  }

  return updatedList;
};

export const toggleReviewHelpful = (productId, reviewId) => {
  if (!productId || !reviewId) {
    return { reviews: [], helpfulVotes: {} };
  }
  const map = loadAllReviewsMap();
  const existing = Array.isArray(map[productId]) ? map[productId] : [];
  const votes = loadHelpfulVotes();
  const alreadyVoted = Boolean(votes[reviewId]);
  const delta = alreadyVoted ? -1 : 1;

  const updatedList = sortByNewest(
    existing.map((item) =>
      item.id === reviewId
        ? { ...item, helpfulCount: Math.max(0, (Number(item.helpfulCount) || 0) + delta) }
        : item
    )
  );
  saveAllReviewsMap({ ...map, [productId]: updatedList });

  const nextVotes = { ...votes };
  if (alreadyVoted) {
    delete nextVotes[reviewId];
  } else {
    nextVotes[reviewId] = true;
  }
  saveHelpfulVotes(nextVotes);

  return { reviews: updatedList, helpfulVotes: nextVotes };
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

export const getRatingDistribution = (reviews = []) => {
  const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach((item) => {
    const score = Math.min(5, Math.max(1, Math.round(Number(item.rating) || 0)));
    counts[score] += 1;
  });
  const total = reviews.length;
  return [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: counts[stars],
    percent: total > 0 ? Math.round((counts[stars] / total) * 100) : 0,
  }));
};

export const loadReviewSummariesMap = () => {
  const map = loadAllReviewsMap();
  const summaries = {};
  Object.keys(map).forEach((productId) => {
    const list = Array.isArray(map[productId]) ? map[productId] : [];
    summaries[productId] = getReviewSummary(list);
  });
  return summaries;
};
