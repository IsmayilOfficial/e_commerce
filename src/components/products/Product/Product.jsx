import React, { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardActions, Typography, Button, IconButton } from '@material-ui/core';
import { AddShoppingCart, Check, Favorite, FavoriteBorder } from '@material-ui/icons';

import useStyles from './styles';

const stripHtml = (html) => (html ? html.replace(/<[^>]+>/g, '').trim() : '');

const Product = ({
  product,
  onAddToCart,
  onSelectProduct,
  isSaved = false,
  onToggleWishlist,
}) => {
  const classes = useStyles();
  const timerRef = useRef(null);
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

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
      onSelectProduct(product);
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
    await onAddToCart(product.id, 1);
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

          <p className={classes.description}>{stripHtml(product.description)}</p>
        </CardContent>
      </div>

      <CardActions className={classes.cardActions}>
        <Button
          type="button"
          variant="contained"
          disabled={isOutOfStock}
          onClick={handleAdd}
          className={`${classes.addButton} ${justAdded ? classes.addedButton : ''}`}
          startIcon={justAdded ? <Check fontSize="small" /> : <AddShoppingCart fontSize="small" />}
          aria-label={`Add ${product.name} to cart`}
        >
          {isOutOfStock ? 'Out of stock' : justAdded ? 'Added to cart' : 'Add to Cart'}
        </Button>
      </CardActions>
    </Card>
  );
};

export default Product;
