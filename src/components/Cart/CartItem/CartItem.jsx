import React from 'react';
import { Button } from '@material-ui/core';

import useStyles from './styles';

const CartItem = ({ item, onUpdateCartQty, onRemoveFromCart }) => {
  const classes = useStyles();

  return (
    <div className={classes.row}>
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

      <div className={classes.info}>
        <div>
          <div className={classes.topRow}>
            <div className={classes.name}>{item.name}</div>
            <div className={classes.lineTotal}>
              {(item.line_total && item.line_total.formatted_with_symbol) || '$0.00'}
            </div>
          </div>
          {item.variant_label && (
            <div className={classes.metaLine}>
              {item.variant && item.variant.colorHex && (
                <span
                  className={classes.variantDot}
                  style={{ backgroundColor: item.variant.colorHex }}
                  aria-hidden="true"
                />
              )}
              <span>{item.variant_label}</span>
            </div>
          )}
          {item.price && item.price.formatted_with_symbol && (
            <div className={classes.unitPrice}>
              {item.price.formatted_with_symbol} each
            </div>
          )}
        </div>

        <div className={classes.controlsRow}>
          <div
            className={classes.qtyStepper}
            aria-label={
              item.variant_label
                ? `Quantity for ${item.name} (${item.variant_label})`
                : `Quantity for ${item.name}`
            }
          >
            <Button
              type="button"
              className={classes.qtyBtn}
              onClick={() => onUpdateCartQty(item.id, item.quantity - 1)}
              aria-label={
                item.variant_label
                  ? `Decrease quantity of ${item.name} (${item.variant_label})`
                  : `Decrease quantity of ${item.name}`
              }
            >
              -
            </Button>
            <span className={classes.qtyText}>{item.quantity}</span>
            <Button
              type="button"
              className={classes.qtyBtn}
              onClick={() => onUpdateCartQty(item.id, item.quantity + 1)}
              aria-label={
                item.variant_label
                  ? `Increase quantity of ${item.name} (${item.variant_label})`
                  : `Increase quantity of ${item.name}`
              }
            >
              +
            </Button>
          </div>

          <Button
            type="button"
            className={classes.removeBtn}
            onClick={() => onRemoveFromCart(item.id)}
            aria-label={
              item.variant_label
                ? `Remove ${item.name} (${item.variant_label})`
                : `Remove ${item.name}`
            }
          >
            Remove
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CartItem;