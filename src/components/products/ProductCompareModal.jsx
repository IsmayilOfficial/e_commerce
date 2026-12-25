import React, { useMemo, useState } from 'react';
import { Dialog, IconButton, Button, Typography } from '@material-ui/core';
import {
  Close,
  AddShoppingCart,
  Favorite,
  FavoriteBorder,
  Star,
} from '@material-ui/icons';

import { getProductPriceHistory } from '../../lib/priceHistory';
import { loadReviewsForProduct, getReviewSummary } from '../../lib/reviewStorage';
import {
  getProductVariants,
  resolveVariant,
  buildVariantLabel,
} from '../../lib/variants';
import useStyles from './compareModalStyles';

const stripHtml = (html) => (html ? html.replace(/<[^>]+>/g, '').trim() : '');

const getCategoryName = (product) =>
  product && product.categories && product.categories.length > 0
    ? product.categories[0].name
    : 'Collection';

const getStockInfo = (product) => {
  if (
    !product ||
    !product.inventory ||
    !product.inventory.managed ||
    typeof product.inventory.available !== 'number'
  ) {
    return { label: 'In stock', outOfStock: false };
  }
  const available = product.inventory.available;
  if (available <= 0) {
    return { label: 'Out of stock', outOfStock: true };
  }
  if (available <= 4) {
    return { label: `Low stock (${available} left)`, outOfStock: false };
  }
  return { label: `In stock (${available} units)`, outOfStock: false };
};

const ProductCompareModal = ({
  products = [],
  open,
  onClose,
  onRemoveProduct,
  onClearAll,
  onAddToCart,
  onInspectProduct,
  wishlistIds = [],
  onToggleWishlist,
}) => {
  const classes = useStyles();
  const [onlyDifferences, setOnlyDifferences] = useState(false);
  const [selectedVariants, setSelectedVariants] = useState({});

  const getActiveVariant = (product) => {
    const saved = selectedVariants[product.id];
    return resolveVariant(product, saved);
  };

  const handleVariantChange = (product, patch) => {
    setSelectedVariants((prev) => {
      const current = resolveVariant(product, prev[product.id]) || {};
      return {
        ...prev,
        [product.id]: resolveVariant(product, { ...current, ...patch }),
      };
    });
  };

  const enrichedProducts = useMemo(() => {
    const mapped = products.map((product) => {
      const priceStats = getProductPriceHistory(product, 6);
      const reviews = loadReviewsForProduct(product.id);
      const reviewSummary = getReviewSummary(reviews);
      const stock = getStockInfo(product);
      const details = Array.isArray(product.details) ? product.details : [];
      const variants = getProductVariants(product);
      return {
        product,
        category: getCategoryName(product),
        priceStats,
        reviewSummary,
        stock,
        details,
        variants,
        overview: stripHtml(product.description),
      };
    });

    const lowestPrice =
      mapped.length > 1
        ? Math.min(...mapped.map((item) => item.priceStats.currentPrice))
        : null;
    const highestRating =
      mapped.length > 1
        ? Math.max(...mapped.map((item) => item.reviewSummary.average))
        : 0;

    return { items: mapped, lowestPrice, highestRating };
  }, [products]);

  const rows = useMemo(() => {
    const { items, lowestPrice, highestRating } = enrichedProducts;

    const allRows = [
      {
        id: 'price',
        label: 'Current Price',
        values: items.map((entry) => entry.priceStats.currentPrice.toFixed(2)),
        render: (entry) => {
          const isBest =
            lowestPrice !== null &&
            items.length > 1 &&
            entry.priceStats.currentPrice === lowestPrice &&
            new Set(items.map((i) => i.priceStats.currentPrice)).size > 1;
          return (
            <div>
              <span className={classes.priceText}>
                ${entry.priceStats.currentPrice.toFixed(2)}
              </span>
              {isBest && <span className={classes.bestBadgeText}>Lowest</span>}
            </div>
          );
        },
      },
      {
        id: 'retail',
        label: 'Retail & Savings',
        values: items.map(
          (entry) => `${entry.priceStats.retailPrice}-${entry.priceStats.discountPercent}`
        ),
        render: (entry) =>
          entry.priceStats.discountPercent > 0 ? (
            <div>
              <span className={classes.strikePrice}>
                ${entry.priceStats.retailPrice.toFixed(2)}
              </span>
              <span className={classes.savingsText}>
                {entry.priceStats.discountPercent}% off (-$
                {entry.priceStats.currentSavings.toFixed(2)})
              </span>
            </div>
          ) : (
            <span className={classes.mutedValue}>
              ${entry.priceStats.retailPrice.toFixed(2)} · Full price
            </span>
          ),
      },
      {
        id: 'sixMonthLow',
        label: '6-Month Low',
        values: items.map((entry) => entry.priceStats.periodLow.toFixed(2)),
        render: (entry) => (
          <span className={classes.mutedValue}>
            ${entry.priceStats.periodLow.toFixed(2)}
          </span>
        ),
      },
      {
        id: 'availability',
        label: 'Availability',
        values: items.map((entry) => entry.stock.label),
        render: (entry) => (
          <span
            className={
              entry.stock.outOfStock ? classes.outOfStockValue : classes.inStockValue
            }
          >
            {entry.stock.label}
          </span>
        ),
      },
      {
        id: 'rating',
        label: 'Customer Rating',
        values: items.map(
          (entry) => `${entry.reviewSummary.average}-${entry.reviewSummary.count}`
        ),
        render: (entry) => {
          if (entry.reviewSummary.count === 0) {
            return <span className={classes.mutedValue}>No reviews yet</span>;
          }
          const isTop =
            highestRating > 0 &&
            entry.reviewSummary.average === highestRating &&
            new Set(items.map((i) => i.reviewSummary.average)).size > 1;
          return (
            <div className={classes.ratingRow}>
              <Star className={classes.starIcon} />
              <span>
                {entry.reviewSummary.average.toFixed(1)} · {entry.reviewSummary.count}{' '}
                {entry.reviewSummary.count === 1 ? 'review' : 'reviews'}
              </span>
              {isTop && <span className={classes.bestBadgeText}>Top rated</span>}
            </div>
          );
        },
      },
      {
        id: 'category',
        label: 'Category',
        values: items.map((entry) => entry.category),
        render: (entry) => (
          <span className={classes.mutedValue}>{entry.category}</span>
        ),
      },
      {
        id: 'sku',
        label: 'SKU',
        values: items.map((entry) => entry.product.sku || '—'),
        render: (entry) => (
          <span className={classes.mutedValue}>{entry.product.sku || '—'}</span>
        ),
      },
      {
        id: 'options',
        label: 'Colors & Sizes',
        values: items.map((entry) =>
          [
            entry.variants.colors.map((c) => c.name).join(', '),
            entry.variants.sizes.join(', '),
          ]
            .filter(Boolean)
            .join(' | ') || '—'
        ),
        render: (entry) => {
          const { colors, sizes } = entry.variants;
          if (!colors.length && !sizes.length) {
            return <span className={classes.mutedValue}>Standard</span>;
          }
          return (
            <div className={classes.optionsSummary}>
              {colors.length > 0 && (
                <div className={classes.optionsLine}>
                  <span>{colors.map((c) => c.name).join(', ')}</span>
                </div>
              )}
              {sizes.length > 0 && (
                <div className={classes.optionsMuted}>{sizes.join(' · ')}</div>
              )}
            </div>
          );
        },
      },
      {
        id: 'overview',
        label: 'Overview',
        values: items.map((entry) => entry.overview),
        render: (entry) => (
          <span className={classes.mutedValue}>{entry.overview || '—'}</span>
        ),
      },
      {
        id: 'specs',
        label: 'Key Specifications',
        values: items.map((entry) => entry.details.join('|')),
        render: (entry) =>
          entry.details.length > 0 ? (
            <ul className={classes.specsList}>
              {entry.details.map((spec, idx) => (
                <li key={idx}>{spec}</li>
              ))}
            </ul>
          ) : (
            <span className={classes.mutedValue}>No additional specifications listed</span>
          ),
      },
    ];

    return allRows.map((row) => {
      const hasDifference = new Set(row.values).size > 1;
      return { ...row, hasDifference };
    });
  }, [enrichedProducts, classes]);

  const visibleRows = onlyDifferences
    ? rows.filter((row) => row.hasDifference)
    : rows;

  const { items } = enrichedProducts;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      aria-labelledby="compare-modal-title"
      PaperProps={{ className: classes.dialogPaper }}
    >
      <div className={classes.header}>
        <div className={classes.headerLeft}>
          <h2 id="compare-modal-title" className={classes.title}>
            Compare Products
          </h2>
          <div className={classes.metaLine}>
            <span>
              {items.length} {items.length === 1 ? 'item' : 'items'} selected
            </span>
            <span aria-hidden="true">·</span>
            <span>Side-by-side features &amp; specifications</span>
          </div>
        </div>

        <div className={classes.headerActions}>
          {items.length >= 2 && (
            <button
              type="button"
              onClick={() => setOnlyDifferences((prev) => !prev)}
              aria-pressed={onlyDifferences}
              className={`${classes.diffToggleBtn} ${
                onlyDifferences ? classes.diffToggleActive : ''
              }`}
            >
              Differences only
            </button>
          )}
          {items.length > 0 && onClearAll && (
            <Button
              type="button"
              onClick={() => {
                onClearAll();
                if (onClose) onClose();
              }}
              className={classes.clearBtn}
            >
              Clear all
            </Button>
          )}
          <IconButton
            onClick={onClose}
            size="small"
            className={classes.closeButton}
            aria-label="Close comparison modal"
          >
            <Close fontSize="small" />
          </IconButton>
        </div>
      </div>

      <div className={classes.scrollArea}>
        {items.length < 2 ? (
          <div className={classes.emptyState}>
            <Typography className={classes.emptyTitle}>
              Select at least 2 products to compare
            </Typography>
            <Typography className={classes.emptyBody}>
              Choose up to 4 products from the catalog to review pricing, ratings, and
              specifications side by side.
            </Typography>
            <Button
              type="button"
              variant="contained"
              onClick={onClose}
              className={classes.addCartBtn}
              style={{ flex: 'none', padding: '8px 20px' }}
            >
              Return to Catalog
            </Button>
          </div>
        ) : (
          <table className={classes.compareTable}>
            <thead>
              <tr>
                <th className={classes.labelCol} scope="col">
                  Product
                </th>
                {items.map((entry) => {
                  const { product, variants } = entry;
                  const isSaved = wishlistIds.includes(product.id);
                  const mediaSrc = product.media && product.media.source;
                  const activeVariant = getActiveVariant(product);
                  const activeVariantLabel = buildVariantLabel(activeVariant);

                  return (
                    <th
                      key={product.id}
                      className={classes.productHeaderCell}
                      scope="col"
                    >
                      <div className={classes.productHeaderTop}>
                        <span className={classes.categoryKicker}>{entry.category}</span>
                        {onRemoveProduct && (
                          <Button
                            type="button"
                            className={classes.removeItemBtn}
                            onClick={() => onRemoveProduct(product.id)}
                          >
                            Remove
                          </Button>
                        )}
                      </div>

                      <div
                        className={classes.thumbWrap}
                        onClick={() => {
                          if (onInspectProduct) {
                            onClose();
                            onInspectProduct(product, activeVariant);
                          }
                        }}
                      >
                        {mediaSrc ? (
                          <img
                            src={mediaSrc}
                            alt={product.name}
                            className={classes.thumbImg}
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className={classes.thumbFallback}>{product.name}</div>
                        )}
                      </div>

                      <button
                        type="button"
                        className={classes.productTitleBtn}
                        onClick={() => {
                          if (onInspectProduct) {
                            onClose();
                            onInspectProduct(product, activeVariant);
                          }
                        }}
                      >
                        {product.name}
                      </button>

                      {(variants.colors.length > 0 || variants.sizes.length > 0) && (
                        <div className={classes.compareVariants}>
                          {variants.colors.length > 0 && (
                            <div
                              className={classes.compareSwatchesRow}
                              role="group"
                              aria-label={`Select color for ${product.name}`}
                            >
                              {variants.colors.map((color) => {
                                const isActive =
                                  activeVariant && activeVariant.color === color.name;
                                return (
                                  <button
                                    key={color.name}
                                    type="button"
                                    onClick={() =>
                                      handleVariantChange(product, { color: color.name })
                                    }
                                    aria-pressed={isActive}
                                    aria-label={`Color ${color.name} for ${product.name}`}
                                    title={color.name}
                                    className={`${classes.compareSwatchBtn} ${
                                      isActive ? classes.compareSwatchBtnActive : ''
                                    }`}
                                  >
                                    <span
                                      className={classes.compareSwatchFill}
                                      style={{ backgroundColor: color.hex }}
                                    />
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {variants.sizes.length > 0 && (
                            <div
                              className={classes.compareSizesRow}
                              role="group"
                              aria-label={`Select size for ${product.name}`}
                            >
                              {variants.sizes.map((size) => {
                                const isActive =
                                  activeVariant && activeVariant.size === size;
                                return (
                                  <button
                                    key={size}
                                    type="button"
                                    onClick={() =>
                                      handleVariantChange(product, { size })
                                    }
                                    aria-pressed={isActive}
                                    className={`${classes.compareSizeBtn} ${
                                      isActive ? classes.compareSizeBtnActive : ''
                                    }`}
                                  >
                                    {size}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}

                      <div className={classes.headerCtaRow}>
                        <Button
                          type="button"
                          variant="contained"
                          disabled={entry.stock.outOfStock}
                          className={classes.addCartBtn}
                          onClick={() =>
                            onAddToCart && onAddToCart(product.id, 1, activeVariant)
                          }
                          startIcon={<AddShoppingCart style={{ fontSize: 15 }} />}
                          aria-label={
                            activeVariantLabel
                              ? `Add ${product.name} (${activeVariantLabel}) to cart`
                              : `Add ${product.name} to cart`
                          }
                        >
                          {entry.stock.outOfStock ? 'Out of stock' : 'Add to Cart'}
                        </Button>

                        {onToggleWishlist && (
                          <IconButton
                            type="button"
                            size="small"
                            onClick={() => onToggleWishlist(product)}
                            className={`${classes.wishlistIconBtn} ${
                              isSaved ? classes.wishlistIconActive : ''
                            }`}
                            aria-pressed={isSaved}
                            aria-label={
                              isSaved
                                ? `Remove ${product.name} from saved items`
                                : `Save ${product.name} to wishlist`
                            }
                          >
                            {isSaved ? (
                              <Favorite fontSize="small" />
                            ) : (
                              <FavoriteBorder fontSize="small" />
                            )}
                          </IconButton>
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody>
              {visibleRows.map((row, rowIdx) => (
                <tr
                  key={row.id}
                  className={rowIdx % 2 === 1 ? classes.rowHighlighted : undefined}
                >
                  <th className={classes.labelCol} scope="row">
                    {row.label}
                  </th>
                  {items.map((entry) => (
                    <td key={entry.product.id} className={classes.valueCell}>
                      {row.render(entry)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Dialog>
  );
};

export default ProductCompareModal;
