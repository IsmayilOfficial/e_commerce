const ORDERS_STORAGE_KEY = 'baku_trade_orders_v1';

export const loadOrders = () => {
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveOrder = (orderRecord) => {
  const existing = loadOrders();
  const filtered = existing.filter(
    (item) => item.customer_reference !== orderRecord.customer_reference
  );
  const updated = [orderRecord, ...filtered];
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota / private mode errors
  }
  return updated;
};

export const clearOrders = () => {
  try {
    window.localStorage.removeItem(ORDERS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return [];
};

export const buildOrderRecord = (incomingOrder = {}, submittedOrder = {}) => {
  const reference =
    incomingOrder.customer_reference ||
    `ORD-${Math.floor(100000 + Math.random() * 900000)}`;

  const lineItems = Array.isArray(submittedOrder.line_items)
    ? submittedOrder.line_items
    : incomingOrder.order && Array.isArray(incomingOrder.order.line_items)
    ? incomingOrder.order.line_items
    : [];

  const subtotal =
    submittedOrder.subtotal ||
    (incomingOrder.order && incomingOrder.order.subtotal) || {
      raw: lineItems.reduce(
        (sum, item) => sum + ((item.line_total && item.line_total.raw) || 0),
        0
      ),
      formatted_with_symbol: `$${lineItems
        .reduce(
          (sum, item) => sum + ((item.line_total && item.line_total.raw) || 0),
          0
        )
        .toFixed(2)}`,
    };

  const customer = incomingOrder.customer || submittedOrder.customer || {};
  const shipping = submittedOrder.shipping || incomingOrder.shipping || {};
  const totals = submittedOrder.totals || null;

  const subtotalAmount =
    (totals && totals.subtotal) ||
    subtotal;
  const discountAmount =
    (totals && totals.discount) ||
    { raw: 0, formatted: '0.00', formatted_with_symbol: '$0.00' };
  const shippingCost =
    (totals && totals.shipping) ||
    { raw: 0, formatted: '0.00', formatted_with_symbol: '$0.00' };
  const totalAmount =
    (totals && totals.total) ||
    subtotalAmount;

  return {
    id: incomingOrder.id || reference,
    customer_reference: reference,
    created_at: new Date().toISOString(),
    status: 'Confirmed — Preparing Shipment',
    customer: {
      firstname: customer.firstname || '',
      lastname: customer.lastname || '',
      email: customer.email || '',
    },
    shipping: {
      street: shipping.street || '',
      town_city: shipping.town_city || '',
      county_state: shipping.county_state || '',
      postal_zip_code: shipping.postal_zip_code || '',
      country: shipping.country || '',
      method:
        (submittedOrder.fulfillment && submittedOrder.fulfillment.shipping_label) ||
        (submittedOrder.fulfillment && submittedOrder.fulfillment.shipping_method) ||
        'Standard Shipping',
    },
    line_items: lineItems,
    subtotal: subtotalAmount,
    promo_code:
      (submittedOrder.promo && submittedOrder.promo.code) || null,
    discount_percent:
      (submittedOrder.promo && submittedOrder.promo.percent) || 0,
    discount: discountAmount,
    shipping_cost: shippingCost,
    total: totalAmount,
    payment_method:
      submittedOrder.payment && submittedOrder.payment.gateway === 'demo'
        ? 'Demo Checkout'
        : 'Card Payment',
  };
};
