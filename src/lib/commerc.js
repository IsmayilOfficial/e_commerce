import Commerce from '@chec/commerce.js';
import runningShoesImg from '../assets/images/product_running_shoes_1797447082553.jpg';
import wirelessHeadphonesImg from '../assets/images/product_wireless_headphones_1797447085090.jpg';
import canvasBackpackImg from '../assets/images/product_canvas_backpack_1797447084653.jpg';
import classicWatchImg from '../assets/images/product_classic_watch_1797447082814.jpg';
import merinoOvershirtImg from '../assets/images/product_merino_overshirt_1797447084593.jpg';
import studioSpeakerImg from '../assets/images/product_studio_speaker_1797447086560.jpg';
import {
  resolveVariant,
  buildVariantLabel,
  buildVariantLineItemId,
  getColorHex,
} from './variants';

const checPublicKey = process.env.REACT_APP_CHEC_PUBLIC_KEY;

const createMockCommerce = () => {
  const sampleProducts = [
    {
      id: 'prod_1',
      sku: 'BT-FW-01',
      name: 'Tempo Slate Runner',
      price: { raw: 79.99, formatted: '79.99', formatted_with_symbol: '$79.99' },
      description: '<p>Lightweight breathable mesh running shoes engineered for daily road miles with dual-density EVA cushioning and high-abrasion rubber outsoles.</p>',
      details: [
        'Engineered open-weave mesh upper with reinforced heel counter',
        '8mm heel-to-toe drop for balanced everyday road pacing',
        'Weight: 245g (US Men’s 9) · Removable antimicrobial insole',
      ],
      variants: {
        colors: [
          { name: 'Slate', hex: '#475569' },
          { name: 'Chalk', hex: '#E2E8F0' },
          { name: 'Obsidian', hex: '#0F172A' },
        ],
        sizes: ['US 8', 'US 9', 'US 10', 'US 11'],
      },
      categories: [{ id: 'cat_footwear', name: 'Footwear', slug: 'footwear' }],
      inventory: { managed: true, available: 14 },
      media: { source: runningShoesImg },
    },
    {
      id: 'prod_2',
      sku: 'BT-AU-02',
      name: 'Studio ANC Headphones',
      price: { raw: 189.0, formatted: '189.00', formatted_with_symbol: '$189.00' },
      description: '<p>Over-ear wireless headphones with brushed aluminum yokes, memory-foam ear cushions, and hybrid active noise cancellation for focused listening.</p>',
      details: [
        '40mm custom neodymium drivers · Bluetooth 5.3 + USB-C audio',
        'Up to 38 hours battery life with ANC enabled',
        'Anodized aluminum headband yokes and replaceable lambskin pads',
      ],
      variants: {
        colors: [
          { name: 'Brushed Silver', hex: '#CBD5E1' },
          { name: 'Matte Black', hex: '#1E293B' },
          { name: 'Warm Sand', hex: '#C7B8A1' },
        ],
        sizes: [],
      },
      categories: [{ id: 'cat_audio', name: 'Audio', slug: 'audio' }],
      inventory: { managed: true, available: 9 },
      media: { source: wirelessHeadphonesImg },
    },
    {
      id: 'prod_3',
      sku: 'BT-CR-03',
      name: 'Waxed Canvas Pack',
      price: { raw: 118.5, formatted: '118.50', formatted_with_symbol: '$118.50' },
      description: '<p>Weather-resistant waxed canvas daypack with full-grain leather straps, solid brass hardware, and a suspended 15-inch laptop sleeve.</p>',
      details: [
        '18oz Halley Stevensons dry-waxed cotton canvas',
        '22L capacity · Padded compartment fits laptops up to 15"',
        'Vegetable-tanned bridle leather trim and YKK AquaGuard zips',
      ],
      variants: {
        colors: [
          { name: 'Field Olive', hex: '#4D5D4E' },
          { name: 'Charcoal', hex: '#334155' },
          { name: 'Saddle Tan', hex: '#9A6B42' },
        ],
        sizes: ['18L', '22L'],
      },
      categories: [{ id: 'cat_carry', name: 'Carry', slug: 'carry' }],
      inventory: { managed: true, available: 6 },
      media: { source: canvasBackpackImg },
    },
    {
      id: 'prod_4',
      sku: 'BT-TP-04',
      name: 'Field Automatic Watch',
      price: { raw: 245.0, formatted: '245.00', formatted_with_symbol: '$245.00' },
      description: '<p>Brushed 38mm stainless-steel case with matte black dial, sapphire crystal, and vegetable-tanned leather strap built for everyday precision.</p>',
      details: [
        '316L brushed stainless-steel 38mm case · 100m water resistance',
        'Japanese automatic movement with 42-hour power reserve',
        'Domed sapphire crystal with anti-reflective inner coating',
      ],
      variants: {
        colors: [
          { name: 'Steel / Black', hex: '#0F172A' },
          { name: 'Steel / Navy', hex: '#1E3A5F' },
        ],
        sizes: ['38mm', '40mm'],
      },
      categories: [{ id: 'cat_timepieces', name: 'Timepieces', slug: 'timepieces' }],
      inventory: { managed: true, available: 3 },
      media: { source: classicWatchImg },
    },
    {
      id: 'prod_5',
      sku: 'BT-AP-05',
      name: 'Heavyweight Merino Overshirt',
      price: { raw: 134.0, formatted: '134.00', formatted_with_symbol: '$134.00' },
      description: '<p>Structured charcoal-navy merino wool overshirt tailored for layering across seasons, finished with natural horn buttons and chest pocket.</p>',
      details: [
        '100% Australian extra-fine merino wool (380 GSM)',
        'Naturally temperature-regulating and odor-resistant',
        'Relaxed boxy fit · Corozo and horn button placket',
      ],
      variants: {
        colors: [
          { name: 'Charcoal Navy', hex: '#1E293B' },
          { name: 'Deep Spruce', hex: '#134E4A' },
          { name: 'Oatmeal', hex: '#D6CEBE' },
        ],
        sizes: ['S', 'M', 'L', 'XL'],
      },
      categories: [{ id: 'cat_apparel', name: 'Apparel', slug: 'apparel' }],
      inventory: { managed: true, available: 11 },
      media: { source: merinoOvershirtImg },
    },
    {
      id: 'prod_6',
      sku: 'BT-AU-06',
      name: 'Monolith Desk Speaker',
      price: { raw: 68.0, formatted: '68.00', formatted_with_symbol: '$68.00' },
      description: '<p>Compact anodized aluminum wireless speaker with woven acoustic fabric grille, tuned for balanced near-field clarity on desks and shelves.</p>',
      details: [
        'Bead-blasted aluminum enclosure with acoustic wool grille',
        'Dual full-range drivers + rear passive bass radiator',
        'USB-C power, 3.5mm aux input, and low-latency wireless pairing',
      ],
      variants: {
        colors: [
          { name: 'Anodized Silver', hex: '#94A3B8' },
          { name: 'Graphite', hex: '#334155' },
        ],
        sizes: [],
      },
      categories: [{ id: 'cat_audio', name: 'Audio', slug: 'audio' }],
      inventory: { managed: true, available: 0 },
      media: { source: studioSpeakerImg },
    },
  ];

  const CART_STORAGE_KEY = 'baku_trade_cart_v1';

  const loadStoredItems = () => {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const saveStoredItems = (items) => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors in restricted environments
    }
  };

  let lineItems = loadStoredItems();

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
      line_items: lineItems.map((item) => {
        const product = sampleProducts.find((p) => p.id === item.product_id);
        const variant = item.variant
          ? {
              ...item.variant,
              colorHex:
                item.variant.colorHex ||
                getColorHex(product, item.variant.color) ||
                null,
            }
          : null;
        return {
          id: item.id,
          product_id: item.product_id,
          name: item.name,
          quantity: item.quantity,
          media: item.media,
          variant,
          variant_label: item.variant_label || buildVariantLabel(variant),
          price: formatMoney(item.unitPrice),
          line_total: formatMoney(item.unitPrice * item.quantity),
        };
      }),
      subtotal: formatMoney(totalAmount),
    };
  };

  return {
    products: {
      list: async () => ({ data: sampleProducts }),
    },
    cart: {
      retrieve: async () => buildCart(),
      add: async (productId, quantity = 1, selectedVariant = null) => {
        const product = sampleProducts.find((p) => p.id === productId);
        if (product) {
          const resolvedVariant = resolveVariant(product, selectedVariant);
          const variantLabel = buildVariantLabel(resolvedVariant);
          const itemId = buildVariantLineItemId(productId, resolvedVariant);

          const existing = lineItems.find((item) => item.id === itemId);
          if (existing) {
            existing.quantity += quantity;
            if (resolvedVariant) {
              existing.variant = resolvedVariant;
              existing.variant_label = variantLabel;
            }
          } else {
            lineItems.push({
              id: itemId,
              product_id: product.id,
              name: product.name,
              unitPrice: product.price.raw,
              quantity,
              media: product.media,
              variant: resolvedVariant,
              variant_label: variantLabel,
            });
          }
          saveStoredItems(lineItems);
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
        saveStoredItems(lineItems);
        return { cart: buildCart() };
      },
      remove: async (lineItemId) => {
        lineItems = lineItems.filter((item) => item.id !== lineItemId);
        saveStoredItems(lineItems);
        return { cart: buildCart() };
      },
      empty: async () => {
        lineItems = [];
        saveStoredItems(lineItems);
        return { cart: buildCart() };
      },
      refresh: async () => {
        lineItems = [];
        saveStoredItems(lineItems);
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
      (productId, quantity = 1, variantData = null) => {
        const isChecVariantMap =
          variantData &&
          typeof variantData === 'object' &&
          !('color' in variantData) &&
          !('size' in variantData);
        return isChecVariantMap
          ? liveCommerce.cart.add(productId, quantity, variantData)
          : liveCommerce.cart.add(productId, quantity);
      },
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
