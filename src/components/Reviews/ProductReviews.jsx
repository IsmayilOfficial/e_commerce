import React, { useEffect, useMemo, useState } from 'react';
import {
  Button,
  FormControl,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@material-ui/core';
import {
  Star,
  StarBorder,
  ThumbUpAltOutlined,
  ThumbUpAlt,
  DeleteOutline,
} from '@material-ui/icons';

import {
  loadReviewsForProduct,
  addProductReview,
  deleteProductReview,
  toggleReviewHelpful,
  loadHelpfulVotes,
  getReviewSummary,
  getRatingDistribution,
} from '../../lib/reviewStorage';
import StarRating from './StarRating';
import useStyles from './productReviewsStyles';

const RATING_LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Okay',
  4: 'Good',
  5: 'Excellent',
};

const MAX_COMMENT_LENGTH = 500;

const formatReviewDate = (isoString) => {
  if (!isoString) return '';
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return '';
  }
};

const ProductReviews = ({ productId, productName = 'this product', onReviewsChange }) => {
  const classes = useStyles();
  const [reviews, setReviews] = useState([]);
  const [helpfulVotes, setHelpfulVotes] = useState(() => loadHelpfulVotes());
  const [ratingInput, setRatingInput] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [authorInput, setAuthorInput] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [commentInput, setCommentInput] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [starFilter, setStarFilter] = useState(0);
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    setReviews(productId ? loadReviewsForProduct(productId) : []);
    setHelpfulVotes(loadHelpfulVotes());
    setRatingInput(5);
    setHoverRating(0);
    setAuthorInput('');
    setTitleInput('');
    setCommentInput('');
    setFormError('');
    setFormSuccess('');
    setStarFilter(0);
    setSortBy('newest');
  }, [productId]);

  const summary = useMemo(() => getReviewSummary(reviews), [reviews]);
  const distribution = useMemo(() => getRatingDistribution(reviews), [reviews]);

  const visibleReviews = useMemo(() => {
    const filtered = starFilter
      ? reviews.filter((item) => Math.round(Number(item.rating) || 0) === starFilter)
      : reviews;

    const sorted = [...filtered];
    if (sortBy === 'highest') {
      sorted.sort((a, b) => Number(b.rating) - Number(a.rating));
    } else if (sortBy === 'lowest') {
      sorted.sort((a, b) => Number(a.rating) - Number(b.rating));
    } else if (sortBy === 'helpful') {
      sorted.sort(
        (a, b) => (Number(b.helpfulCount) || 0) - (Number(a.helpfulCount) || 0)
      );
    } else {
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return sorted;
  }, [reviews, starFilter, sortBy]);

  const notifyChange = (updatedList) => {
    if (onReviewsChange) {
      onReviewsChange(productId, getReviewSummary(updatedList));
    }
  };

  const handleReviewSubmit = (event) => {
    event.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!authorInput.trim()) {
      setFormError('Please enter your name.');
      return;
    }
    if (!commentInput.trim()) {
      setFormError('Please write a review comment.');
      return;
    }

    const updated = addProductReview(productId, {
      author: authorInput,
      rating: ratingInput,
      title: titleInput,
      comment: commentInput,
    });
    setReviews(updated);
    setAuthorInput('');
    setTitleInput('');
    setCommentInput('');
    setRatingInput(5);
    setStarFilter(0);
    setFormSuccess('Thank you — your review has been saved.');
    notifyChange(updated);
  };

  const handleToggleHelpful = (reviewId) => {
    const result = toggleReviewHelpful(productId, reviewId);
    setReviews(result.reviews);
    setHelpfulVotes(result.helpfulVotes);
  };

  const handleDeleteReview = (reviewId) => {
    const updated = deleteProductReview(productId, reviewId);
    setReviews(updated);
    notifyChange(updated);
  };

  const activeStars = hoverRating || ratingInput;

  return (
    <section
      id="product-reviews-section"
      className={classes.section}
      aria-label="Customer reviews"
    >
      <div className={classes.header}>
        <Typography className={classes.heading} component="h3">
          Customer Reviews
        </Typography>
        <div className={classes.summaryLine}>
          {summary.count > 0 ? (
            <>
              <StarRating value={summary.average} size={15} />
              <span>
                {summary.average.toFixed(1)} out of 5 · {summary.count}{' '}
                {summary.count === 1 ? 'review' : 'reviews'}
              </span>
            </>
          ) : (
            <span>No reviews yet</span>
          )}
        </div>
      </div>

      {summary.count > 0 && (
        <div className={classes.overviewCard}>
          <div className={classes.scoreBlock}>
            <div className={classes.averageScore}>{summary.average.toFixed(1)}</div>
            <StarRating value={summary.average} size={18} />
            <div className={classes.scoreMeta}>
              Based on {summary.count}{' '}
              {summary.count === 1 ? 'rating' : 'ratings'}
            </div>
          </div>

          <div
            className={classes.distributionList}
            role="group"
            aria-label="Filter reviews by star rating"
          >
            {distribution.map((row) => {
              const isSelected = starFilter === row.stars;
              return (
                <button
                  key={row.stars}
                  type="button"
                  onClick={() =>
                    setStarFilter((prev) => (prev === row.stars ? 0 : row.stars))
                  }
                  aria-pressed={isSelected}
                  aria-label={`Filter by ${row.stars} stars (${row.count})`}
                  className={`${classes.barRowBtn} ${
                    isSelected ? classes.barRowActive : ''
                  }`}
                >
                  <span className={classes.barLabel}>{row.stars} star</span>
                  <span className={classes.barTrack} aria-hidden="true">
                    <span
                      className={classes.barFill}
                      style={{ width: `${row.percent}%` }}
                    />
                  </span>
                  <span className={classes.barCount}>{row.count}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className={classes.layout}>
        <form className={classes.form} onSubmit={handleReviewSubmit}>
          <h4 className={classes.formTitle}>Write a review</h4>

          <div className={classes.starPickerRow}>
            <div
              className={classes.starButtonsGroup}
              role="group"
              aria-label="Select star rating"
              onMouseLeave={() => setHoverRating(0)}
            >
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = star <= activeStars;
                return (
                  <button
                    key={star}
                    type="button"
                    className={classes.starPickerBtn}
                    onMouseEnter={() => setHoverRating(star)}
                    onClick={() => setRatingInput(star)}
                    aria-pressed={ratingInput === star}
                    aria-label={`Rate ${star} out of 5 stars`}
                  >
                    {filled ? (
                      <Star fontSize="small" />
                    ) : (
                      <StarBorder fontSize="small" className={classes.unfilledStar} />
                    )}
                  </button>
                );
              })}
            </div>
            <span className={classes.starLabelText}>
              {activeStars} / 5 · {RATING_LABELS[activeStars]}
            </span>
          </div>

          <TextField
            variant="outlined"
            size="small"
            placeholder="Your name"
            value={authorInput}
            onChange={(e) => setAuthorInput(e.target.value)}
            className={classes.input}
            inputProps={{ 'aria-label': 'Reviewer name', maxLength: 60 }}
          />

          <TextField
            variant="outlined"
            size="small"
            placeholder="Review headline (optional)"
            value={titleInput}
            onChange={(e) => setTitleInput(e.target.value)}
            className={classes.input}
            inputProps={{ 'aria-label': 'Review headline', maxLength: 80 }}
          />

          <TextField
            variant="outlined"
            size="small"
            multiline
            minRows={3}
            placeholder="Share your experience with this product..."
            value={commentInput}
            onChange={(e) => setCommentInput(e.target.value)}
            className={classes.input}
            inputProps={{
              'aria-label': 'Review comment',
              maxLength: MAX_COMMENT_LENGTH,
            }}
          />
          <span className={classes.charCount}>
            {commentInput.length} / {MAX_COMMENT_LENGTH}
          </span>

          {formError && (
            <div className={classes.formError} role="alert">
              {formError}
            </div>
          )}

          {formSuccess && (
            <div className={classes.formSuccess} role="status">
              {formSuccess}
            </div>
          )}

          <Button type="submit" variant="contained" className={classes.submitBtn}>
            Submit Review
          </Button>
        </form>

        <div className={classes.listColumn}>
          {reviews.length > 0 && (
            <div className={classes.listToolbar}>
              <div className={classes.filterInfo}>
                <span>
                  {starFilter > 0
                    ? `Showing ${visibleReviews.length} ${starFilter}-star ${
                        visibleReviews.length === 1 ? 'review' : 'reviews'
                      }`
                    : `${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'}`}
                </span>
                {starFilter > 0 && (
                  <button
                    type="button"
                    onClick={() => setStarFilter(0)}
                    className={classes.clearFilterBtn}
                  >
                    Show all
                  </button>
                )}
              </div>

              <FormControl variant="outlined" size="small">
                <Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className={classes.sortSelect}
                  inputProps={{ 'aria-label': 'Sort reviews' }}
                >
                  <MenuItem value="newest">Newest first</MenuItem>
                  <MenuItem value="highest">Highest rated</MenuItem>
                  <MenuItem value="lowest">Lowest rated</MenuItem>
                  <MenuItem value="helpful">Most helpful</MenuItem>
                </Select>
              </FormControl>
            </div>
          )}

          <div className={classes.reviewsList}>
            {reviews.length === 0 ? (
              <div className={classes.emptyState}>
                No reviews yet. Be the first to rate {productName}.
              </div>
            ) : visibleReviews.length === 0 ? (
              <div className={classes.emptyState}>
                No {starFilter}-star reviews yet.{' '}
                <button
                  type="button"
                  onClick={() => setStarFilter(0)}
                  className={classes.clearFilterBtn}
                >
                  Clear filter
                </button>
              </div>
            ) : (
              visibleReviews.map((review) => {
                const isHelpful = Boolean(helpfulVotes[review.id]);
                const helpfulCount = Number(review.helpfulCount) || 0;

                return (
                  <article key={review.id} className={classes.reviewItem}>
                    <div className={classes.reviewItemHeader}>
                      <div className={classes.reviewAuthorGroup}>
                        <StarRating value={review.rating} size={14} />
                        <span className={classes.reviewAuthor}>{review.author}</span>
                      </div>
                      <span className={classes.reviewDate}>
                        {formatReviewDate(review.createdAt)}
                      </span>
                    </div>

                    {review.title && (
                      <h5 className={classes.reviewTitle}>{review.title}</h5>
                    )}

                    <p className={classes.reviewComment}>{review.comment}</p>

                    <div className={classes.reviewActions}>
                      <button
                        type="button"
                        onClick={() => handleToggleHelpful(review.id)}
                        aria-pressed={isHelpful}
                        aria-label={`Mark review by ${review.author} as helpful`}
                        className={`${classes.actionLinkBtn} ${
                          isHelpful ? classes.actionLinkActive : ''
                        }`}
                      >
                        {isHelpful ? (
                          <ThumbUpAlt style={{ fontSize: 13 }} />
                        ) : (
                          <ThumbUpAltOutlined style={{ fontSize: 13 }} />
                        )}
                        <span>Helpful ({helpfulCount})</span>
                      </button>

                      {review.isUserReview && (
                        <button
                          type="button"
                          onClick={() => handleDeleteReview(review.id)}
                          aria-label={`Delete review by ${review.author}`}
                          className={classes.deleteBtn}
                        >
                          <DeleteOutline style={{ fontSize: 14 }} />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductReviews;
