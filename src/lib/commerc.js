import Commerce from '@chec/commerce.js';

const checPublicKey = process.env.REACT_APP_CHEC_PUBLIC_KEY;

const makeSvgThumb = (label, bg) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="${bg}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="32" font-weight="600" fill="#ffffff">${label}</text></svg>`
  )}`;

const createMockCommerce = () => {
  console.warn('[AI Studio] REACT_APP_CHEC_PUBLIC_KEY not set — using in-memory mock Commerce.js client');

  const sampleProducts = [
    {
      id: 'prod_1',
      name: 'Running Shoes',
      price: { raw: 79.99, formatted: '79.99', formatted_with_symbol: '$79.99' },
      description: '<p>Lightweight breathable running shoes for daily training.</p>',
      media: { source: makeSvgThumb('Running Shoes', '#3f51b5') },
    },
    {
      id: 'prod_2',
      name: 'Wireless Headphones',
      price: { raw: 129.0, formatted: '129.00', formatted_with_symbol: '$129.00' },
      description: '<p>Over-ear Bluetooth headphones with active noise cancellation.</p>',
      media: { source: makeSvgThumb('Wireless Headphones', '#00897b') },
    },
    {
      id: 'prod_3',
      name: 'Canvas Backpack',
      price: { raw: 54.5, formatted: '54.50', formatted_with_symbol: '$54.50' },
      description: '<p>Durable everyday backpack with padded 15-inch laptop sleeve.</p>',
      media: { source: makeSvgThumb('Canvas Backpack', '#5e35b1') },
    },
    {
      id: 'prod_4',
      name: 'Classic Watch',
      price: { raw: 149.0, formatted: '149.00', formatted_with_symbol: '$149.00' },
      description: '<p>Minimalist stainless-steel timepiece with leather strap.</p>',
      media: { source: makeSvgThumb('Classic Watch', '#d81b60') },
    },
  ];

  let lineItems = [];

  const formatMoney = (amount) => ({
    raw: Number(amount.toFixed(2)),
    formatted: amount.toFixed(2),
    formatted_with_symbol: `$${amount.toFixed(2)}`,
  });

  const buildCart = () => {
    const totalItems = lineItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = lineItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    return {
      id: 'cart_mock_1',
      total_items: totalItems,
      line_items: lineItems.map((item) => ({
        id: item.id,
        product_id: item.product_id,
        name: item.name,
        quantity: item.quantity,
        media: item.media,
        line_total: formatMoney(item.unitPrice * item.quantity),
      })),
      subtotal: formatMoney(totalAmount),
    };
  };

  return {
    products: {
      list: async () => ({ data: sampleProducts }),
    },
    cart: {
      retrieve: async () => buildCart(),
      add: async (productId, quantity = 1) => {
        const product = sampleProducts.find((p) => p.id === productId);
        if (product) {
          const existing = lineItems.find((item) => item.product_id === productId);
          if (existing) {
            existing.quantity += quantity;
          } else {
            lineItems.push({
              id: `item_${productId}`,
              product_id: product.id,
              name: product.name,
              unitPrice: product.price.raw,
              quantity,
              media: product.media,
            });
          }
        }
        return { cart: buildCart() };
      },
      update: async (lineItemId, { quantity }) => {
        if (quantity <= 0) {
          lineItems = lineItems.filter((item) => item.id !== lineItemId);
        } else {
          lineItems = lineItems.map((item) =>
            item.id === lineItemId ? { ...item, quantity } : item
          );
        }
        return { cart: buildCart() };
      },
      remove: async (lineItemId) => {
        lineItems = lineItems.filter((item) => item.id !== lineItemId);
        return { cart: buildCart() };
      },
      empty: async () => {
        lineItems = [];
        return { cart: buildCart() };
      },
      refresh: async () => {
        lineItems = [];
        return buildCart();
      },
    },
    checkout: {
      generateToken: async () => {
        const cart = buildCart();
        return {
          id: 'chkt_mock_1',
          live: {
            line_items: cart.line_items,
            subtotal: cart.subtotal,
          },
        };
      },
      getShippingOptions: async () => [
        {
          id: 'ship_standard',
          description: 'Standard Shipping',
          price: formatMoney(0),
        },
        {
          id: 'ship_express',
          description: 'Express Shipping',
          price: formatMoney(15),
        },
      ],
      capture: async (_checkoutTokenId, orderData) => ({
        customer: orderData.customer,
        customer_reference: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      }),
    },
    services: {
      localeListShippingCountries: async () => ({
        countries: {
          US: 'United States',
          AZ: 'Azerbaijan',
          GB: 'United Kingdom',
        },
      }),
      localeListSubdivisions: async (countryCode) => {
        if (countryCode === 'AZ') {
          return { subdivisions: { BA: 'Baku', GA: 'Ganja', SM: 'Sumqayit' } };
        }
        if (countryCode === 'GB') {
          return { subdivisions: { ENG: 'England', SCT: 'Scotland', WLS: 'Wales' } };
        }
        return { subdivisions: { CA: 'California', NY: 'New York', TX: 'Texas' } };
      },
    },
  };
};

const mockCommerce = createMockCommerce();

let liveCommerce = null;
if (checPublicKey) {
  try {
    liveCommerce = new Commerce(checPublicKey, true);
  } catch (err) {
    console.warn('[AI Studio] Failed to initialize Commerce.js client — using mock fallback', err);
  }
}

let useMock = !liveCommerce;

const withFallback = (liveFn, mockFn) => async (...args) => {
  if (useMock || !liveCommerce) {
    return mockFn(...args);
  }
  try {
    return await liveFn(...args);
  } catch (err) {
    console.warn('[AI Studio] Commerce.js API unreachable — switching to in-memory mock store', err);
    useMock = true;
    return mockFn(...args);
  }
};

export const commerce = {
  products: {
    list: withFallback(
      (...args) => liveCommerce.products.list(...args),
      (...args) => mockCommerce.products.list(...args)
    ),
  },
  cart: {
    retrieve: withFallback(
      (...args) => liveCommerce.cart.retrieve(...args),
      (...args) => mockCommerce.cart.retrieve(...args)
    ),
    add: withFallback(
      (...args) => liveCommerce.cart.add(...args),
      (...args) => mockCommerce.cart.add(...args)
    ),
    update: withFallback(
      (...args) => liveCommerce.cart.update(...args),
      (...args) => mockCommerce.cart.update(...args)
    ),
    remove: withFallback(
      (...args) => liveCommerce.cart.remove(...args),
      (...args) => mockCommerce.cart.remove(...args)
    ),
    empty: withFallback(
      (...args) => liveCommerce.cart.empty(...args),
      (...args) => mockCommerce.cart.empty(...args)
    ),
    refresh: withFallback(
      (...args) => liveCommerce.cart.refresh(...args),
      (...args) => mockCommerce.cart.refresh(...args)
    ),
  },
  checkout: {
    generateToken: withFallback(
      (...args) => liveCommerce.checkout.generateToken(...args),
      (...args) => mockCommerce.checkout.generateToken(...args)
    ),
    getShippingOptions: withFallback(
      (...args) => liveCommerce.checkout.getShippingOptions(...args),
      (...args) => mockCommerce.checkout.getShippingOptions(...args)
    ),
    capture: withFallback(
      (...args) => liveCommerce.checkout.capture(...args),
      (...args) => mockCommerce.checkout.capture(...args)
    ),
  },
  services: {
    localeListShippingCountries: withFallback(
      (...args) => liveCommerce.services.localeListShippingCountries(...args),
      (...args) => mockCommerce.services.localeListShippingCountries(...args)
    ),
    localeListSubdivisions: withFallback(
      (...args) => liveCommerce.services.localeListSubdivisions(...args),
      (...args) => mockCommerce.services.localeListSubdivisions(...args)
    ),
  },
};

