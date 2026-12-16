import React from 'react';
import { Drawer, IconButton, Button, Typography } from '@material-ui/core';
import { Close, FavoriteBorder, AddShoppingCart } from '@material-ui/icons';

import useStyles from './wishlistDrawerStyles';

const isProductOutOfStock = (product) =>
  Boolean(
    product &&
      product.inventory &&
      product.inventory.managed &&
      typeof product.inventory.available === 'number' &&
      product.inventory.available <= 0
  );

const WishlistDrawer = ({
  open,
  onClose,
  items = [],
  onRemoveItem,
  onAddToCart,
  onMoveAllToCart,
  onClearWishlist,
}) => {
  const classes = useStyles();
  const inStockCount = items.filter((item) => !isProductOutOfStock(item)).length;

  const handleMoveSingleToCart = async (product) => {
    if (isProductOutOfStock(product)) return;
    if (onAddToCart) {
      await onAddToCart(product.id, 1);
    }
    if (onRemoveItem) {
      onRemoveItem(product.id);
    }
    if (onClose) {
      onClose();
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{ className: classes.drawerPaper }}
      aria-label="Saved items drawer"
    >
      <div className={classes.header}>
        <div className={classes.headerTitleGroup}>
          <h2 className={classes.headerTitle}>Saved Items</h2>
          <span className={classes.itemCount}>
            {items.length} {items.length === 1 ? 'item' : 'items'}
          </span>
        </div>
        <IconButton
          onClick={onClose}
          size="small"
          className={classes.closeButton}
          aria-label="Close saved items"
        >
          <Close fontSize="small" />
        </IconButton>
      </div>

      <div className={classes.body}>
        {items.length === 0 ? (
          <div className={classes.emptyState}>
            <FavoriteBorder className={classes.emptyIcon} />
            <Typography className={classes.emptyTitle}>No saved items yet</Typography>
            <Typography className={classes.emptyBody}>
              Bookmark favorite products from the catalog or product details to view them here.
            </Typography>
            <Button
              type="button"
              variant="contained"
              onClick={onClose}
              className={classes.browseBtn}
            >
              Browse Catalog
            </Button>
          </div>
        ) : (
          <div className={classes.itemsList}>
            {items.map((item) => {
              const outOfStock = isProductOutOfStock(item);
              const categoryName =
                item.categories && item.categories.length > 0
                  ? item.categories[0].name
                  : 'Collection';
              const priceLabel =
                (item.price &&
                  (item.price.formatted_with_symbol || `$${item.price.formatted}`)) ||
                '$0.00';

              return (
                <div key={item.id} className={classes.itemRow}>
                  <div className={classes.thumbWrap}>
                    {item.media && item.media.source ? (
                      <img
                        src={item.media.source}
                        alt={item.name}
                        className={classes.thumbImg}
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className={classes.thumbFallback}>{item.name}</div>
                    )}
                  </div>

                  <div className={classes.itemInfo}>
                    <div>
                      <div className={classes.itemMeta}>
                        {categoryName} · {outOfStock ? 'Out of stock' : 'In stock'}
                      </div>
                      <div className={classes.itemTop}>
                        <div className={classes.itemName}>{item.name}</div>
                        <div className={classes.itemPrice}>{priceLabel}</div>
                      </div>
                    </div>

                    <div className={classes.itemControls}>
                      <Button
                        type="button"
                        variant="contained"
                        disabled={outOfStock}
                        className={classes.addToCartBtn}
                        onClick={() => handleMoveSingleToCart(item)}
                        startIcon={<AddShoppingCart style={{ fontSize: 15 }} />}
                      >
                        {outOfStock ? 'Out of stock' : 'Move to Cart'}
                      </Button>

                      <Button
                        type="button"
                        className={classes.removeBtn}
                        onClick={() => onRemoveItem && onRemoveItem(item.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {items.length > 0 && (
        <div className={classes.footer}>
          <Button
            type="button"
            variant="contained"
            disabled={inStockCount === 0}
            className={classes.moveAllBtn}
            onClick={() => onMoveAllToCart && onMoveAllToCart()}
          >
            {inStockCount > 0
              ? `Move All In-Stock to Cart (${inStockCount})`
              : 'All Saved Items Out of Stock'}
          </Button>
          <Button
            type="button"
            className={classes.clearBtn}
            onClick={() => onClearWishlist && onClearWishlist()}
          >
            Clear saved items
          </Button>
        </div>
      )}
    </Drawer>
  );
};

export default WishlistDrawer;
