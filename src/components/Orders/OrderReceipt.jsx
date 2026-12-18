import React from 'react';
import { Button } from '@material-ui/core';
import { CheckCircleOutline } from '@material-ui/icons';
import { Link } from 'react-router-dom';

import useStyles from './styles';

const formatOrderDate = (isoString) => {
  if (!isoString) return '';
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
};

const OrderReceipt = ({ order, showNavigationActions = false }) => {
  const classes = useStyles();

  if (!order) return null;

  const customerName = [
    order.customer && order.customer.firstname,
    order.customer && order.customer.lastname,
  ]
    .filter(Boolean)
    .join(' ');

  const shippingLines = [
    order.shipping && order.shipping.street,
    [
      order.shipping && order.shipping.town_city,
      order.shipping && order.shipping.county_state,
      order.shipping && order.shipping.postal_zip_code,
    ]
      .filter(Boolean)
      .join(', '),
    order.shipping && order.shipping.country,
  ].filter(Boolean);

  const lineItems = Array.isArray(order.line_items) ? order.line_items : [];
  const subtotalFormatted =
    (order.subtotal && order.subtotal.formatted_with_symbol) || '$0.00';
  const discountRaw = (order.discount && order.discount.raw) || 0;
  const discountFormatted =
    (order.discount && order.discount.formatted_with_symbol) || '$0.00';
  const shippingRaw = (order.shipping_cost && order.shipping_cost.raw) || 0;
  const shippingFormatted =
    shippingRaw > 0
      ? order.shipping_cost.formatted_with_symbol
      : 'Free';
  const totalFormatted =
    (order.total && order.total.formatted_with_symbol) || subtotalFormatted;

  return (
    <div>
      <div className={classes.receiptHeader}>
        <div>
          <div className={classes.statusBanner}>
            <CheckCircleOutline fontSize="small" />
            <span>
              Order #{order.customer_reference} {order.status || 'Confirmed — Preparing Shipment'}
            </span>
          </div>
          <h3 className={classes.receiptTitle}>
            Thank you{customerName ? `, ${customerName}` : ''}
          </h3>
          {order.created_at && (
            <div className={classes.receiptDate}>
              Placed on {formatOrderDate(order.created_at)}
            </div>
          )}
        </div>
      </div>

      <div className={classes.infoGrid}>
        <div>
          <div className={classes.infoLabel}>Customer & Payment</div>
          <div className={classes.infoValue}>
            <div>{customerName || 'Guest Customer'}</div>
            {order.customer && order.customer.email && <div>{order.customer.email}</div>}
            <div className={classes.paymentMeta}>
              {order.payment_method || 'Card Payment'}
            </div>
          </div>
        </div>

        <div>
          <div className={classes.infoLabel}>Shipping Destination</div>
          <div className={classes.infoValue}>
            {shippingLines.length > 0 ? (
              shippingLines.map((line, idx) => <div key={idx}>{line}</div>)
            ) : (
              <div>Standard Delivery</div>
            )}
          </div>
        </div>
      </div>

      {lineItems.length > 0 && (
        <div className={classes.itemsTable}>
          {lineItems.map((item) => (
            <div key={item.id || item.name} className={classes.lineItemRow}>
              <div className={classes.lineItemLeft}>
                {item.media && item.media.source && (
                  <img
                    src={item.media.source}
                    alt={item.name}
                    className={classes.lineItemThumb}
                    referrerPolicy="no-referrer"
                  />
                )}
                <div style={{ minWidth: 0 }}>
                  <div className={classes.lineItemName}>{item.name}</div>
                  <div className={classes.lineItemQty}>
                    {item.variant_label ? `${item.variant_label} · ` : ''}
                    Quantity: {item.quantity}
                  </div>
                </div>
              </div>
              <div className={classes.lineItemPrice}>
                {(item.line_total && item.line_total.formatted_with_symbol) || '$0.00'}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className={classes.breakdownBlock}>
        <div className={classes.breakdownRow}>
          <span>Subtotal</span>
          <span>{subtotalFormatted}</span>
        </div>
        {discountRaw > 0 && order.promo_code && (
          <div className={`${classes.breakdownRow} ${classes.discountRow}`}>
            <span>Discount ({order.promo_code})</span>
            <span>-{discountFormatted}</span>
          </div>
        )}
        <div className={classes.breakdownRow}>
          <span>{(order.shipping && order.shipping.method) || 'Shipping'}</span>
          <span>{shippingFormatted}</span>
        </div>
      </div>

      <div className={classes.totalBar}>
        <span className={classes.totalLabel}>Total Paid</span>
        <span className={classes.totalValue}>{totalFormatted}</span>
      </div>

      {showNavigationActions && (
        <div className={classes.receiptActions}>
          <Button
            component={Link}
            to="/orders"
            variant="contained"
            className={classes.primaryBtn}
          >
            View Order History
          </Button>
          <Button
            component={Link}
            to="/"
            variant="outlined"
            className={classes.secondaryBtn}
          >
            Continue Shopping
          </Button>
        </div>
      )}
    </div>
  );
};

export default OrderReceipt;
