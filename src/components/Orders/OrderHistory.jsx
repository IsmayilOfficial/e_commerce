import React, { useState } from 'react';
import { Button, Typography } from '@material-ui/core';
import { ReceiptOutlined } from '@material-ui/icons';
import { Link } from 'react-router-dom';

import OrderReceipt from './OrderReceipt';
import useStyles from './styles';

const formatShortDate = (isoString) => {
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

const OrderHistory = ({ orders = [], onClearOrders }) => {
  const classes = useStyles();
  const [expandedId, setExpandedId] = useState(
    orders.length > 0 ? orders[0].customer_reference : null
  );

  const toggleOrder = (ref) => {
    setExpandedId((prev) => (prev === ref ? null : ref));
  };

  return (
    <main className={classes.page}>
      <div className={classes.toolbar} />
      <div className={classes.container}>
        <section className={classes.headerSection}>
          <div>
            <h1 className={classes.heading}>Order History</h1>
            <p className={classes.subtitle}>
              Completed orders and itemized receipts saved to this browser.
            </p>
          </div>
          {orders.length > 0 && (
            <div className={classes.headerActions}>
              <span className={classes.countText}>
                {orders.length} {orders.length === 1 ? 'order' : 'orders'}
              </span>
              {onClearOrders && (
                <Button type="button" onClick={onClearOrders} className={classes.clearBtn}>
                  Clear history
                </Button>
              )}
            </div>
          )}
        </section>

        {orders.length === 0 ? (
          <div className={classes.emptyBox}>
            <ReceiptOutlined className={classes.emptyIcon} />
            <Typography className={classes.emptyTitle}>No completed orders yet</Typography>
            <Typography className={classes.emptyBody}>
              Once you complete a checkout, your order receipt will appear here.
            </Typography>
            <Button
              component={Link}
              to="/"
              variant="contained"
              className={classes.primaryBtn}
            >
              Browse Catalog
            </Button>
          </div>
        ) : (
          <div className={classes.ordersList}>
            {orders.map((order) => {
              const isExpanded = expandedId === order.customer_reference;
              const itemCount = Array.isArray(order.line_items)
                ? order.line_items.reduce((sum, item) => sum + (item.quantity || 1), 0)
                : 0;
              const customerName = [
                order.customer && order.customer.firstname,
                order.customer && order.customer.lastname,
              ]
                .filter(Boolean)
                .join(' ');
              const totalFormatted =
                (order.total && order.total.formatted_with_symbol) ||
                (order.subtotal && order.subtotal.formatted_with_symbol) ||
                '$0.00';

              return (
                <article key={order.customer_reference} className={classes.orderCard}>
                  <div className={classes.orderSummaryRow}>
                    <div className={classes.orderMetaBlock}>
                      <div className={classes.orderRefLine}>
                        <span className={classes.orderRef}>#{order.customer_reference}</span>
                        <span aria-hidden="true" className={classes.dotSeparator}>·</span>
                        <span className={classes.orderStatus}>
                          {order.status || 'Confirmed'}
                        </span>
                      </div>
                      <div className={classes.orderSubMeta}>
                        <span>{formatShortDate(order.created_at)}</span>
                        {customerName && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{customerName}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>
                          {itemCount} {itemCount === 1 ? 'item' : 'items'}
                        </span>
                      </div>
                    </div>

                    <div className={classes.orderRightGroup}>
                      <span className={classes.orderTotal}>{totalFormatted}</span>
                      <Button
                        type="button"
                        variant="outlined"
                        className={classes.toggleReceiptBtn}
                        onClick={() => toggleOrder(order.customer_reference)}
                        aria-expanded={isExpanded}
                      >
                        {isExpanded ? 'Hide Receipt' : 'View Receipt'}
                      </Button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className={classes.receiptExpanded}>
                      <OrderReceipt order={order} />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};

export default OrderHistory;
