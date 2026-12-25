import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Dialog, IconButton, Button, Typography, TextField } from '@material-ui/core';
import {
  Close,
  AddShoppingCart,
  Check,
  Favorite,
  FavoriteBorder,
  Star,
  StarBorder,
} from '@material-ui/icons';

import {
  loadReviewsForProduct,
  addProductReview,
  getReviewSummary,
} from '../../lib/reviewStorage';
import { getProductPriceHistory } from '../../lib/priceHistory';
import {
  getProductVariants,
  resolveVariant,
  buildVariantLabel,
} from '../../lib/variants';
import ProductPriceChart from './ProductPriceChart';
import RecentlyViewedSection from './RecentlyViewedSection';
import useStyles from './productDetailStyles';

const stripHtml = (html) => (html ? html.replace(/<[^>]+>/g, '').trim() : '');

const getRawPrice = (product) => {
  if (product && product.price && typeof product.price.raw === 'number') {
    return product.price.raw;
  }
  if (product && product.price && product.price.formatted) {
    const parsed = parseFloat(String(product.price.formatted).replace(/[^0-9.]/g, ''));
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
};

const getFormattedPrice = (product) =>
  (product &&
    product.price &&
    (product.price.formatted_with_symbol || `$${product.price.formatted}`)) ||
  '$0.00';

const getCategoryName = (product) =>
  product && product.categories && product.categories.length > 0
    ? product.categories[0].name
    : 'Collection';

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

const ProductDetailModal = ({
  product,
  initialVariant = null,
  allProducts = [],
  open,
  onClose,
  onSelectProduct,
  onAddToCart,
  isSaved = false,
  onToggleWishlist,
  recentlyViewedProducts = [],
  onClearRecentlyViewed,
}) => {
  const classes = useStyles();
  const scrollContainerRef = useRef(null);
  const timerRef = useRef(null);
  const productId = product ? product.id : null;

  const [quantity, setQuantity] = useState(1);
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');

  const [reviews, setReviews] = useState([]);
  const [ratingInput, setRatingInput] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [authorInput, setAuthorInput] = useState('');
  const [commentInput, setCommentInput] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    const resolved = resolveVariant(product, initialVariant);

    setQuantity(1);
    setImgError(false);
    setJustAdded(false);
    setSelectedColor((resolved && resolved.color) || '');
    setSelectedSize((resolved && resolved.size) || '');
    setRatingInput(5);
    setHoverRating(0);
    setAuthorInput('');
    setCommentInput('');
    setReviewError('');
    setReviewSuccess('');
    setReviews(productId ? loadReviewsForProduct(productId) : []);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [productId, open, product, initialVariant]);

  const reviewSummary = useMemo(() => getReviewSummary(reviews), [reviews]);

  const relatedProducts = useMemo(() => {
    if (!product || !allProducts.length) return [];
    const currentCatSlugs = Array.isArray(product.categories)
      ? product.categories.map((c) => c.slug || c.name)
      : [];
    const currentPrice = getRawPrice(product);

    return allProducts
      .filter((item) => item.id !== product.id)
      .map((item) => {
        const itemCats = Array.isArray(item.categories)
          ? item.categories.map((c) => c.slug || c.name)
          : [];
        const sharesCategory = itemCats.some((slug) => currentCatSlugs.includes(slug));
        const priceDiff = Math.abs(getRawPrice(item) - currentPrice);
        return { item, sharesCategory, priceDiff };
      })
      .sort((a, b) => {
        if (a.sharesCategory !== b.sharesCategory) {
          return a.sharesCategory ? -1 : 1;
        }
        return a.priceDiff - b.priceDiff;
      })
      .slice(0, 3)
      .map((entry) => entry.item);
  }, [product, allProducts]);

  if (!product) return null;

  const categoryName = getCategoryName(product);
  const availableStock =
    product.inventory &&
    product.inventory.managed &&
    typeof product.inventory.available === 'number'
      ? product.inventory.available
      : null;

  const isOutOfStock = availableStock !== null && availableStock <= 0;
  const maxQuantity = availableStock !== null && availableStock > 0 ? availableStock : 10;
  const rawUnitPrice = getRawPrice(product);
  const lineTotalFormatted = `$${(rawUnitPrice * quantity).toFixed(2)}`;
  const mediaSrc = product.media && product.media.source;
  const priceMeta = getProductPriceHistory(product, 6);

  const { colors: variantColors, sizes: variantSizes } = getProductVariants(product);
  const currentVariant =
    variantColors.length > 0 || variantSizes.length > 0
      ? resolveVariant(product, {
          color: selectedColor,
          size: selectedSize,
        })
      : null;
  const activeColorName = (currentVariant && currentVariant.color) || '';
  const activeColorHex = (currentVariant && currentVariant.colorHex) || '';
  const activeSize = (currentVariant && currentVariant.size) || '';
  const currentVariantLabel = buildVariantLabel(currentVariant);

  const handleAdd = async () => {
    if (isOutOfStock || !onAddToCart) return;
    await onAddToCart(product.id, quantity, currentVariant);
    setJustAdded(true);
    if (onClose) {
      onClose();
    } else {
      timerRef.current = setTimeout(() => setJustAdded(false), 1400);
    }
  };

  const handleReviewSubmit = (event) => {
    event.preventDefault();
    setReviewError('');
    setReviewSuccess('');

    if (!authorInput.trim()) {
      setReviewError('Please enter your name.');
      return;
    }
    if (!commentInput.trim()) {
      setReviewError('Please write a review comment.');
      return;
    }

    const updated = addProductReview(product.id, {
      author: authorInput,
      rating: ratingInput,
      comment: commentInput,
    });
    setReviews(updated);
    setAuthorInput('');
    setCommentInput('');
    setRatingInput(5);
    setReviewSuccess('Thank you — your review has been saved.');
  };

  const activeStars = hoverRating || ratingInput;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      aria-labelledby="product-detail-title"
      PaperProps={{ className: classes.dialogPaper }}
    >
      <div ref={scrollContainerRef} className={classes.dialogBody} style={{ overflowY: 'auto' }}>
        <IconButton
          onClick={onClose}
          className={classes.closeButton}
          aria-label="Close product details"
          size="small"
        >
          <Close fontSize="small" />
        </IconButton>

        <div className={classes.splitGrid}>
          <div className={classes.imageFrame}>
            {mediaSrc && !imgError ? (
              <img
                src={mediaSrc}
                alt={product.name}
                className={classes.image}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className={classes.imageFallback}>
                <Typography variant="subtitle1" style={{ fontWeight: 600 }}>
                  {product.name}
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  {categoryName}
                </Typography>
              </div>
            )}
          </div>

          <div className={classes.purchaseModule}>
            <div className={classes.metaLine}>
              <span>{categoryName}</span>
              {product.sku && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{product.sku}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className={isOutOfStock ? classes.outOfStock : undefined}>
                {isOutOfStock
                  ? 'Out of stock'
                  : availableStock !== null
                  ? `${availableStock} in stock`
                  : 'In stock'}
              </span>
            </div>

            <h2 id="product-detail-title" className={classes.title}>
              {product.name}
            </h2>

            <div className={classes.priceRow}>
              <span className={classes.price}>{getFormattedPrice(product)}</span>
              {priceMeta.discountPercent > 0 && (
                <>
                  <span className={classes.comparePrice}>
                    ${priceMeta.retailPrice.toFixed(2)}
                  </span>
                  <span className={classes.discountText}>
                    Save {priceMeta.discountPercent}%
                  </span>
                </>
              )}
            </div>

            <p className={classes.description}>{stripHtml(product.description)}</p>

            {Array.isArray(product.details) && product.details.length > 0 && (
              <ul className={classes.detailsList}>
                {product.details.map((detail, idx) => (
                  <li key={idx}>{detail}</li>
                ))}
              </ul>
            )}

            {(variantColors.length > 0 || variantSizes.length > 0) && (
              <div className={classes.variantsBlock}>
                {variantColors.length > 0 && (
                  <div className={classes.variantGroup}>
                    <div className={classes.variantLabelRow}>
                      <span className={classes.variantLabel}>Color</span>
                      <span className={classes.variantSelectedChip}>
                        {activeColorHex && (
                          <span
                            className={classes.variantSelectedDot}
                            style={{ backgroundColor: activeColorHex }}
                            aria-hidden="true"
                          />
                        )}
                        <span className={classes.variantSelectedText}>
                          {activeColorName}
                        </span>
                      </span>
                    </div>
                    <div className={classes.swatchesRow} role="group" aria-label="Select color">
                      {variantColors.map((color) => {
                        const isActive = activeColorName === color.name;
                        return (
                          <button
                            key={color.name}
                            type="button"
                            onClick={() => setSelectedColor(color.name)}
                            aria-pressed={isActive}
                            aria-label={`Color ${color.name}`}
                            title={color.name}
                            className={`${classes.swatchBtn} ${
                              isActive ? classes.swatchBtnActive : ''
                            }`}
                          >
                            <span
                              className={classes.swatchFill}
                              style={{ backgroundColor: color.hex }}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {variantSizes.length > 0 && (
                  <div className={classes.variantGroup}>
                    <div className={classes.variantLabelRow}>
                      <span className={classes.variantLabel}>Size</span>
                      <span className={classes.variantSelectedText}>
                        {activeSize}
                      </span>
                    </div>
                    <div className={classes.sizesRow} role="group" aria-label="Select size">
                      {variantSizes.map((size) => {
                        const isActive = activeSize === size;
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => setSelectedSize(size)}
                            aria-pressed={isActive}
                            className={`${classes.sizeBtn} ${
                              isActive ? classes.sizeBtnActive : ''
                            }`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className={classes.actionsRow}>
              <div className={classes.qtyStepper} aria-label="Select quantity">
                <Button
                  type="button"
                  className={classes.qtyButton}
                  disabled={isOutOfStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  -
                </Button>
                <span className={classes.qtyValue}>{quantity}</span>
                <Button
                  type="button"
                  className={classes.qtyButton}
                  disabled={isOutOfStock || quantity >= maxQuantity}
                  onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
                  aria-label="Increase quantity"
                >
                  +
                </Button>
              </div>

              <Button
                type="button"
                variant="contained"
                disabled={isOutOfStock}
                onClick={handleAdd}
                className={`${classes.addToCartButton} ${justAdded ? classes.addedButton : ''}`}
                startIcon={justAdded ? <Check fontSize="small" /> : <AddShoppingCart fontSize="small" />}
                aria-label={
                  isOutOfStock
                    ? `${product.name} is out of stock`
                    : currentVariantLabel
                    ? `Add ${product.name} (${currentVariantLabel}) to cart for ${lineTotalFormatted}`
                    : `Add ${product.name} to cart for ${lineTotalFormatted}`
                }
              >
                {isOutOfStock
                  ? 'Out of stock'
                  : justAdded
                  ? 'Added to cart'
                  : `Add to Cart · ${lineTotalFormatted}`}
              </Button>

              {onToggleWishlist && (
                <IconButton
                  type="button"
                  onClick={() => onToggleWishlist(product)}
                  className={`${classes.saveButton} ${isSaved ? classes.saveButtonActive : ''}`}
                  aria-pressed={isSaved}
                  aria-label={isSaved ? `Remove ${product.name} from saved items` : `Save ${product.name} to wishlist`}
                >
                  {isSaved ? <Favorite fontSize="small" /> : <FavoriteBorder fontSize="small" />}
                </IconButton>
              )}
            </div>
          </div>
        </div>

        <ProductPriceChart product={product} />

        <section className={classes.reviewsSection} aria-label="Customer reviews">
          <div className={classes.reviewsHeader}>
            <Typography className={classes.reviewsHeading} component="h3">
              Customer Reviews
            </Typography>
            <div className={classes.ratingSummary}>
              {reviewSummary.count > 0 ? (
                <>
                  <span className={classes.summaryStars} aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((star) =>
                      star <= Math.round(reviewSummary.average) ? (
                        <Star key={star} style={{ fontSize: 16 }} />
                      ) : (
                        <StarBorder
                          key={star}
                          className={classes.unfilledStar}
                          style={{ fontSize: 16 }}
                        />
                      )
                    )}
                  </span>
                  <span>
                    {reviewSummary.average.toFixed(1)} out of 5 · {reviewSummary.count}{' '}
                    {reviewSummary.count === 1 ? 'review' : 'reviews'}
                  </span>
                </>
              ) : (
                <span>No reviews yet</span>
              )}
            </div>
          </div>

          <div className={classes.reviewsLayout}>
            <form className={classes.reviewForm} onSubmit={handleReviewSubmit}>
              <h4 className={classes.reviewFormTitle}>Write a review</h4>

              <div className={classes.starSelectorRow}>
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
                <span className={classes.starLabelText}>{ratingInput} / 5 stars</span>
              </div>

              <TextField
                variant="outlined"
                size="small"
                placeholder="Your name"
                value={authorInput}
                onChange={(e) => setAuthorInput(e.target.value)}
                className={classes.reviewInput}
                inputProps={{ 'aria-label': 'Reviewer name', maxLength: 60 }}
              />

              <TextField
                variant="outlined"
                size="small"
                multiline
                minRows={3}
                placeholder="Share your experience with this product..."
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                className={classes.reviewInput}
                inputProps={{ 'aria-label': 'Review comment', maxLength: 500 }}
              />

              {reviewError && (
                <div className={classes.reviewFormError} role="alert">
                  {reviewError}
                </div>
              )}

              {reviewSuccess && (
                <div className={classes.reviewFormSuccess} role="status">
                  {reviewSuccess}
                </div>
              )}

              <Button type="submit" variant="contained" className={classes.submitReviewBtn}>
                Submit Review
              </Button>
            </form>

            <div className={classes.reviewsList}>
              {reviews.length === 0 ? (
                <div className={classes.emptyReviews}>
                  No reviews yet. Be the first to rate {product.name}.
                </div>
              ) : (
                reviews.map((review) => (
                  <article key={review.id} className={classes.reviewItem}>
                    <div className={classes.reviewItemHeader}>
                      <div className={classes.reviewAuthorGroup}>
                        <span className={classes.summaryStars} aria-label={`${review.rating} out of 5 stars`}>
                          {[1, 2, 3, 4, 5].map((star) =>
                            star <= review.rating ? (
                              <Star key={star} style={{ fontSize: 15 }} />
                            ) : (
                              <StarBorder
                                key={star}
                                className={classes.unfilledStar}
                                style={{ fontSize: 15 }}
                              />
                            )
                          )}
                        </span>
                        <span className={classes.reviewAuthor}>{review.author}</span>
                      </div>
                      <span className={classes.reviewDate}>
                        {formatReviewDate(review.createdAt)}
                      </span>
                    </div>
                    <p className={classes.reviewComment}>{review.comment}</p>
                  </article>
                ))
              )}
            </div>
          </div>
        </section>

        {relatedProducts.length > 0 && (
          <section className={classes.relatedSection} aria-label="Related products">
            <Typography className={classes.relatedHeading} component="h3">
              Related Items
            </Typography>
            <div className={classes.relatedGrid}>
              {relatedProducts.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={classes.relatedCard}
                  onClick={() => onSelectProduct && onSelectProduct(item)}
                >
                  <div className={classes.relatedImageWrap}>
                    {item.media && item.media.source ? (
                      <img
                        src={item.media.source}
                        alt={item.name}
                        className={classes.image}
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className={classes.imageFallback}>
                        <Typography variant="caption">{item.name}</Typography>
                      </div>
                    )}
                  </div>
                  <div className={classes.relatedBody}>
                    <div className={classes.relatedCategory}>{getCategoryName(item)}</div>
                    <div className={classes.relatedTitleRow}>
                      <span className={classes.relatedTitle}>{item.name}</span>
                      <span className={classes.relatedPrice}>{getFormattedPrice(item)}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        <RecentlyViewedSection
          products={recentlyViewedProducts.filter((item) => item.id !== product.id)}
          onSelectProduct={onSelectProduct}
          onClearHistory={onClearRecentlyViewed}
          variant="modal"
        />
      </div>
    </Dialog>
  );
};

export default ProductDetailModal;
