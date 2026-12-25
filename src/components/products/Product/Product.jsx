import React, { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardActions, Typography, Button, IconButton } from '@material-ui/core';
import {
  AddShoppingCart,
  Check,
  Favorite,
  FavoriteBorder,
  CompareArrows,
} from '@material-ui/icons';

import {
  getProductVariants,
  resolveVariant,
  buildVariantLabel,
} from '../../../lib/variants';
import StarRating from '../../Reviews/StarRating';
import useStyles from './styles';

const stripHtml = (html) => (html ? html.replace(/<[^>]+>/g, '').trim() : '');

const Product = ({
  product,
  onAddToCart,
  onSelectProduct,
  isSaved = false,
  onToggleWishlist,
  isCompared = false,
  compareDisabled = false,
  onToggleCompare,
  ratingSummary = null,
}) => {
  const classes = useStyles();
  const timerRef = useRef(null);
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const { colors: variantColors, sizes: variantSizes } = getProductVariants(product);
  const hasVariantOptions = variantColors.length > 0 || variantSizes.length > 0;

  const [selectedColor, setSelectedColor] = useState(() =>
    variantColors.length > 0 ? variantColors[0].name : ''
  );
  const [selectedSize, setSelectedSize] = useState(() =>
    variantSizes.length > 0 ? variantSizes[0] : ''
  );

  useEffect(() => {
    const next = getProductVariants(product);
    setSelectedColor(next.colors.length > 0 ? next.colors[0].name : '');
    setSelectedSize(next.sizes.length > 0 ? next.sizes[0] : '');
  }, [product]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const currentVariant = hasVariantOptions
    ? resolveVariant(product, {
        color: selectedColor,
        size: selectedSize,
      })
    : null;
  const activeColorName = (currentVariant && currentVariant.color) || '';
  const activeSize = (currentVariant && currentVariant.size) || '';
  const currentVariantLabel = buildVariantLabel(currentVariant);

  const categoryName =
    product.categories && product.categories.length > 0
      ? product.categories[0].name
      : 'Collection';

  const isOutOfStock =
    product.inventory &&
    product.inventory.managed &&
    typeof product.inventory.available === 'number' &&
    product.inventory.available <= 0;

  const isLowStock =
    !isOutOfStock &&
    product.inventory &&
    product.inventory.managed &&
    typeof product.inventory.available === 'number' &&
    product.inventory.available <= 4;

  const formattedPrice =
    (product.price && (product.price.formatted_with_symbol || `$${product.price.formatted}`)) ||
    '$0.00';

  const mediaSrc = product.media && product.media.source;

  const handleOpenDetails = () => {
    if (onSelectProduct) {
      onSelectProduct(product, currentVariant);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleOpenDetails();
    }
  };

  const handleAdd = async (event) => {
    event.stopPropagation();
    if (isOutOfStock || !onAddToCart) return;
    await onAddToCart(product.id, 1, currentVariant);
    setJustAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setJustAdded(false), 1200);
  };

  const handleToggleSave = (event) => {
    event.stopPropagation();
    if (onToggleWishlist) {
      onToggleWishlist(product);
    }
  };

  const handleToggleCompareClick = (event) => {
    event.stopPropagation();
    if (onToggleCompare) {
      onToggleCompare(product);
    }
  };

  return (
    <Card className={classes.root}>
      {onToggleWishlist && (
        <IconButton
          type="button"
          size="small"
          onClick={handleToggleSave}
          className={`${classes.wishlistBtn} ${isSaved ? classes.wishlistBtnActive : ''}`}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Remove ${product.name} from saved items` : `Save ${product.name} to wishlist`}
        >
          {isSaved ? <Favorite fontSize="small" /> : <FavoriteBorder fontSize="small" />}
        </IconButton>
      )}

      <div
        className={classes.clickableArea}
        onClick={handleOpenDetails}
        onKeyDown={handleKeyDown}
        role="button"
        tabIndex={0}
        aria-label={`View details for ${product.name}`}
      >
        <div className={classes.mediaWrap}>
          {mediaSrc && !imgError ? (
            <img
              src={mediaSrc}
              alt={product.name}
              className={classes.mediaImg}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className={classes.mediaFallback}>
              <Typography variant="subtitle2" style={{ fontWeight: 600 }}>
                {product.name}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                {categoryName}
              </Typography>
            </div>
          )}
        </div>

        <CardContent className={classes.cardBody}>
          <div className={classes.metaRow}>
            <span>{categoryName}</span>
            <span aria-hidden="true">·</span>
            <span className={isOutOfStock ? classes.outOfStockText : undefined}>
              {isOutOfStock ? 'Out of stock' : isLowStock ? 'Low stock' : 'In stock'}
            </span>
          </div>

          <div className={classes.titlePriceRow}>
            <Typography className={classes.title} component="h2">
              {product.name}
            </Typography>
            <Typography className={classes.price} component="span">
              {formattedPrice}
            </Typography>
          </div>

          {ratingSummary && ratingSummary.count > 0 && (
            <div className={classes.ratingRow}>
              <StarRating value={ratingSummary.average} size={13.5} />
              <span>
                {ratingSummary.average.toFixed(1)} ({ratingSummary.count})
              </span>
            </div>
          )}

          <p className={classes.description}>{stripHtml(product.description)}</p>
        </CardContent>
      </div>

      {hasVariantOptions && (
        <div className={classes.cardVariants} aria-label={`Options for ${product.name}`}>
          {variantColors.length > 0 && (
            <div className={classes.variantRow}>
              <div
                className={classes.swatchesGroup}
                role="group"
                aria-label={`Select color for ${product.name}`}
              >
                {variantColors.map((color) => {
                  const isActive = activeColorName === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedColor(color.name);
                      }}
                      aria-pressed={isActive}
                      aria-label={`Color ${color.name} for ${product.name}`}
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
              <span className={classes.colorValueText}>{activeColorName}</span>
            </div>
          )}

          {variantSizes.length > 0 && (
            <div
              className={classes.sizesGroup}
              role="group"
              aria-label={`Select size for ${product.name}`}
            >
              {variantSizes.map((size) => {
                const isActive = activeSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedSize(size);
                    }}
                    aria-pressed={isActive}
                    aria-label={`Size ${size} for ${product.name}`}
                    className={`${classes.sizeBtn} ${
                      isActive ? classes.sizeBtnActive : ''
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

      <CardActions className={classes.cardActions}>
        <Button
          type="button"
          variant="contained"
          disabled={isOutOfStock}
          onClick={handleAdd}
          className={`${classes.addButton} ${justAdded ? classes.addedButton : ''}`}
          startIcon={justAdded ? <Check fontSize="small" /> : <AddShoppingCart fontSize="small" />}
          aria-label={
            currentVariantLabel
              ? `Add ${product.name} (${currentVariantLabel}) to cart`
              : `Add ${product.name} to cart`
          }
        >
          {isOutOfStock ? 'Out of stock' : justAdded ? 'Added' : 'Add to Cart'}
        </Button>

        {onToggleCompare && (
          <Button
            type="button"
            variant="outlined"
            disabled={!isCompared && compareDisabled}
            onClick={handleToggleCompareClick}
            className={`${classes.compareButton} ${
              isCompared ? classes.compareButtonActive : ''
            }`}
            startIcon={
              isCompared ? (
                <Check style={{ fontSize: 16 }} />
              ) : (
                <CompareArrows style={{ fontSize: 16 }} />
              )
            }
            aria-pressed={isCompared}
            aria-label={
              isCompared
                ? `Remove ${product.name} from comparison`
                : `Select ${product.name} to compare`
            }
          >
            {isCompared ? 'Comparing' : 'Compare'}
          </Button>
        )}
      </CardActions>
    </Card>
  );
};

export default Product;
