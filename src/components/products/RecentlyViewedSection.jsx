import React, { useRef } from 'react';
import { IconButton, Button, Typography } from '@material-ui/core';
import { ChevronLeft, ChevronRight } from '@material-ui/icons';

import useStyles from './recentlyViewedStyles';

const getCategoryName = (product) =>
  product && product.categories && product.categories.length > 0
    ? product.categories[0].name
    : 'Collection';

const getFormattedPrice = (product) =>
  (product &&
    product.price &&
    (product.price.formatted_with_symbol || `$${product.price.formatted}`)) ||
  '$0.00';

const isOutOfStock = (product) =>
  Boolean(
    product &&
      product.inventory &&
      product.inventory.managed &&
      typeof product.inventory.available === 'number' &&
      product.inventory.available <= 0
  );

const RecentlyViewedSection = ({
  products = [],
  onSelectProduct,
  onClearHistory,
  variant = 'catalog',
}) => {
  const classes = useStyles();
  const trackRef = useRef(null);

  if (!products.length) return null;

  const isModal = variant === 'modal';

  const scrollTrackBy = (delta) => {
    if (trackRef.current) {
      trackRef.current.scrollBy({ left: delta, behavior: 'smooth' });
    }
  };

  return (
    <section
      className={isModal ? classes.modalSection : classes.catalogSection}
      aria-label="Recently viewed products"
    >
      <div className={classes.headerRow}>
        <div className={classes.titleGroup}>
          <Typography
            className={isModal ? classes.modalHeading : classes.heading}
            component={isModal ? 'h3' : 'h2'}
          >
            Recently Viewed Products
          </Typography>
          <span className={classes.metaCount}>
            {products.length} {products.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        <div className={classes.controlsGroup}>
          {onClearHistory && (
            <Button
              type="button"
              onClick={onClearHistory}
              className={classes.clearBtn}
            >
              Clear history
            </Button>
          )}
          <IconButton
            type="button"
            size="small"
            onClick={() => scrollTrackBy(-260)}
            className={classes.scrollBtn}
            aria-label="Scroll recently viewed left"
          >
            <ChevronLeft fontSize="small" />
          </IconButton>
          <IconButton
            type="button"
            size="small"
            onClick={() => scrollTrackBy(260)}
            className={classes.scrollBtn}
            aria-label="Scroll recently viewed right"
          >
            <ChevronRight fontSize="small" />
          </IconButton>
        </div>
      </div>

      <div ref={trackRef} className={classes.scrollTrack}>
        {products.map((item) => {
          const outOfStock = isOutOfStock(item);
          const mediaSrc = item.media && item.media.source;

          return (
            <button
              key={item.id}
              type="button"
              className={`${classes.card} ${isModal ? classes.modalCard : ''}`}
              onClick={() => onSelectProduct && onSelectProduct(item)}
              aria-label={`View recently viewed product ${item.name}`}
            >
              <div className={classes.imageWrap}>
                {mediaSrc ? (
                  <img
                    src={mediaSrc}
                    alt={item.name}
                    className={classes.image}
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className={classes.imageFallback}>{item.name}</div>
                )}
              </div>

              <div className={classes.cardBody}>
                <div className={classes.metaLine}>
                  <span>{getCategoryName(item)}</span>
                  <span aria-hidden="true">·</span>
                  <span className={outOfStock ? classes.outOfStock : undefined}>
                    {outOfStock ? 'Out of stock' : 'In stock'}
                  </span>
                </div>
                <div className={classes.titlePriceRow}>
                  <span className={classes.title}>{item.name}</span>
                  <span className={classes.price}>{getFormattedPrice(item)}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default RecentlyViewedSection;
