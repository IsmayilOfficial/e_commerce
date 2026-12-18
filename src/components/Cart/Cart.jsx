import React from 'react';
import { Typography, Button } from '@material-ui/core';
import { ShoppingCartOutlined } from '@material-ui/icons';
import { Link } from 'react-router-dom';

import CartItem from './CartItem/CartItem';
import PromoCodeInput from './PromoCodeInput';
import { calculateOrderTotals } from '../../lib/promoCode';
import useStyles from './styles';

const Cart = ({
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
    <main className={classes.page}>
      <div className={classes.toolbar} />
      <div className={classes.container}>
        <div className={classes.headerRow}>
          <div>
            <h1 className={classes.heading}>Shopping Cart</h1>
            <p className={classes.subtitle}>
              Review your items, apply a seasonal promo code, and continue to checkout.
            </p>
          </div>
          {lineItems.length > 0 && (
            <span className={classes.countText}>
              {totalItems} {totalItems === 1 ? 'item' : 'items'}
            </span>
          )}
        </div>

        {!cart.line_items ? (
          <div className={classes.emptyBox}>
            <Typography className={classes.emptyTitle}>Loading cart...</Typography>
          </div>
        ) : lineItems.length === 0 ? (
          <div className={classes.emptyBox}>
            <ShoppingCartOutlined className={classes.emptyIcon} />
            <Typography className={classes.emptyTitle}>Your cart is empty</Typography>
            <Typography className={classes.emptyBody}>
              Add items from the catalog to review variants, promo codes, and shipping.
            </Typography>
            <Button
              component={Link}
              to="/"
              variant="contained"
              className={classes.browseBtn}
            >
              Browse Catalog
            </Button>
          </div>
        ) : (
          <div className={classes.layoutGrid}>
            <section className={classes.itemsPanel} aria-label="Cart items">
              {lineItems.map((lineItem) => (
                <CartItem
                  key={lineItem.id}
                  item={lineItem}
                  onUpdateCartQty={onUpdateCartQty}
                  onRemoveFromCart={onRemoveFromCart}
                />
              ))}
            </section>

            <aside className={classes.summaryPanel} aria-label="Order summary">
              <h2 className={classes.summaryTitle}>Order Summary</h2>

              <div className={classes.promoSection}>
                <PromoCodeInput
                  appliedPromo={appliedPromo}
                  onApplyPromo={onApplyPromo}
                  onRemovePromo={onRemovePromo}
                  inputId="cart-page-promo-input"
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
              <div className={classes.summaryLine}>
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>

              <div className={classes.totalRow}>
                <span className={classes.totalLabel}>Estimated Total</span>
                <span className={classes.totalValue}>{totals.total.formatted_with_symbol}</span>
              </div>

              <Button
                component={Link}
                to="/checkout"
                variant="contained"
                className={classes.checkoutBtn}
              >
                Proceed to Checkout
              </Button>

              <div className={classes.secondaryActions}>
                <Button component={Link} to="/" className={classes.textBtn}>
                  Continue shopping
                </Button>
                <Button
                  type="button"
                  onClick={onEmptyCart}
                  className={classes.dangerTextBtn}
                >
                  Clear cart
                </Button>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
};

export default Cart;