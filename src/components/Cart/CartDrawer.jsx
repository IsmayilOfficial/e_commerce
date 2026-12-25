import React from 'react';
import { Drawer, IconButton, Button, Typography } from '@material-ui/core';
import { Close, ShoppingCartOutlined } from '@material-ui/icons';
import { Link } from 'react-router-dom';

import PromoCodeInput from './PromoCodeInput';
import { calculateOrderTotals } from '../../lib/promoCode';
import useStyles from './cartDrawerStyles';

const CartDrawer = ({
  open,
  onClose,
  cart = {},
  onUpdateCartQty,
  onRemoveFromCart,
  onEmptyCart,
  appliedPromo = null,
  onApplyPromo,
  onRemovePromo,
}) => {
  const classes = useStyles();
  const lineItems = Array.isArray(cart.line_items) ? cart.line_items : [];
  const totalItems = cart.total_items || 0;
  const subtotalRaw = (cart.subtotal && cart.subtotal.raw) || 0;
  const totals = calculateOrderTotals({ subtotalRaw, promo: appliedPromo });

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{ className: classes.drawerPaper }}
      aria-label="Shopping cart drawer"
    >
      <div className={classes.header}>
        <div className={classes.headerTitleGroup}>
          <h2 className={classes.headerTitle}>Shopping Cart</h2>
          <span className={classes.itemCount}>
            {totalItems} {totalItems === 1 ? 'item' : 'items'}
          </span>
        </div>
        <IconButton
          onClick={onClose}
          size="small"
          className={classes.closeButton}
          aria-label="Close shopping cart"
        >
          <Close fontSize="small" />
        </IconButton>
      </div>

      <div className={classes.body}>
        {lineItems.length === 0 ? (
          <div className={classes.emptyState}>
            <ShoppingCartOutlined className={classes.emptyIcon} />
            <Typography className={classes.emptyTitle}>Your cart is empty</Typography>
            <Typography className={classes.emptyBody}>
              Add items from the catalog or product details to see them here.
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
            {lineItems.map((item) => (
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
                    <div className={classes.itemTop}>
                      <div className={classes.itemName}>{item.name}</div>
                      <div className={classes.itemLineTotal}>
                        {(item.line_total && item.line_total.formatted_with_symbol) || '$0.00'}
                      </div>
                    </div>
                    {item.variant_label && (
                      <div className={classes.itemVariant}>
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
                      <div className={classes.itemUnitPrice}>
                        {item.price.formatted_with_symbol} each
                      </div>
                    )}
                  </div>

                  <div className={classes.itemControls}>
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
            ))}
          </div>
        )}
      </div>

      {lineItems.length > 0 && (
        <div className={classes.footer}>
          <div className={classes.promoBlock}>
            <PromoCodeInput
              appliedPromo={appliedPromo}
              onApplyPromo={onApplyPromo}
              onRemovePromo={onRemovePromo}
              showLabel={false}
              inputId="cart-drawer-promo-input"
            />
          </div>

          <div className={classes.summaryLine}>
            <span>Subtotal</span>
            <span>{totals.subtotal.formatted_with_symbol}</span>
          </div>
          {totals.discount.raw > 0 && (
            <div className={`${classes.summaryLine} ${classes.discountLine}`}>
              <span>Discount ({appliedPromo.code})</span>
              <span>-{totals.discount.formatted_with_symbol}</span>
            </div>
          )}
          <div className={classes.subtotalRow}>
            <span className={classes.subtotalLabel}>Estimated Total</span>
            <span className={classes.subtotalValue}>{totals.total.formatted_with_symbol}</span>
          </div>
          <div className={classes.shippingNote}>
            Shipping calculated at checkout.
          </div>

          <Button
            component={Link}
            to="/checkout"
            variant="contained"
            className={classes.checkoutBtn}
            onClick={onClose}
          >
            Proceed to Checkout
          </Button>

          <div className={classes.secondaryFooterActions}>
            <Button
              type="button"
              className={classes.textActionBtn}
              onClick={onEmptyCart}
            >
              Clear cart
            </Button>
            <Button
              component={Link}
              to="/cart"
              className={classes.textActionBtn}
              onClick={onClose}
            >
              View full cart
            </Button>
          </div>
        </div>
      )}
    </Drawer>
  );
};

export default CartDrawer;
