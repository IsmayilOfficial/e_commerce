# Baku Trade — Modern React E-Commerce Storefront

**Baku Trade** is a responsive, production-ready e-commerce web application built with **React**, **Material-UI**, **Commerce.js**, and **Stripe**. Designed around a clean editorial retail aesthetic, it pairs real-time product discovery, an interactive product detail modal, persistent slide-over wishlist and cart drawers, and a complete checkout-to-receipt order history workflow.

---

## Visual Walkthrough

### 1. Searchable & Filterable Product Catalog
Real-time keyword search, dynamic category tabs, price-range and availability filters, multi-column sorting, and responsive 4:3 product cards with tabular pricing and stock indicators.

![Baku Trade Product Catalog](docs/screenshots/01-product-catalog.png)

### 2. Product Detail Modal & Related Recommendations
Clicking any product card opens a two-column detail modal featuring high-resolution product imagery, SKU and live inventory count, technical specifications, a bounded quantity stepper, wishlist bookmarking, and dynamically ranked **Related Items** that switch the view in place.

![Product Detail Modal](docs/screenshots/02-product-detail-modal.png)

### 3. Slide-Over Shopping Cart Drawer
Adding any item from the catalog or detail modal immediately updates cart state (persisted to `localStorage`) and slides open the cart drawer with itemized thumbnails, unit pricing, quantity steppers, item removal, live subtotal calculation, and direct checkout navigation.

![Shopping Cart Drawer](docs/screenshots/03-cart-drawer.png)

### 4. Wishlist & Saved Items Drawer
Shoppers can bookmark favorite items directly from product cards or the product detail modal and manage them in a dedicated **Saved Items** drawer—moving individual products or all in-stock items straight into the cart in one click.

![Saved Items Drawer](docs/screenshots/04-wishlist-drawer.png)

### 5. Multi-Step Checkout & Confirmation Receipt
A two-step checkout flow collects shipping details, dynamically loads shipping countries, subdivisions, and rates, supports both **Stripe CardElement** payments and a built-in **Demo Checkout** mode, and renders an itemized order confirmation receipt.

![Order Confirmation Receipt](docs/screenshots/05-order-confirmation.png)

### 6. Persistent Order History
Every completed order is automatically saved to `localStorage` and surfaced in the **Order History** view (`/orders`), where users can inspect past order references, timestamps, customer/shipping summaries, and expandable itemized receipts.

![Order History View](docs/screenshots/06-order-history.png)

---

## What Was Built & Architectural Highlights

### Resilient Headless Commerce Layer (`src/lib/commerc.js`)
- Wraps the `@chec/commerce.js` client in an automatic failover proxy.
- When `REACT_APP_CHEC_PUBLIC_KEY` is configured and reachable, live Chec API calls power products, carts, shipping regions, and checkout capture.
- When keys are omitted or the upstream API is unreachable, the client transparently switches to a stateful in-memory + `localStorage` store—preventing runtime crashes and keeping every storefront flow fully interactive offline or in sandbox environments.

### Catalog Discovery & Accessibility (`src/components/products/`)
- **`ProductCatalog.jsx`**: Memoized filtering pipeline combining search across product names, descriptions, and categories with category tabs, price tiers (`Under $75`, `$75 – $150`, `$150+`), an `In stock only` toggle, and sorting (`Featured`, `Price: Low to High`, `Price: High to Low`, `Name: A–Z`). Includes dedicated loading, error-retry, and empty-filter states.
- **`Product.jsx`**: Accessible card layout separating the clickable detail trigger from sibling wishlist and cart buttons (avoiding nested interactive elements), with image error fallbacks and instant visual confirmation when adding to cart.
- **`ProductDetailModal.jsx`**: Keyboard-accessible modal (`Esc` and close controls) with category- and price-proximity matching for related items.

### State Persistence Across Sessions (`src/lib/`)
- **`cart` (`baku_trade_cart_v1`)**: Persists cart line items, quantities, and subtotals across reloads in fallback mode.
- **`wishlistStorage.js` (`baku_trade_wishlist_v1`)**: Stores saved product snapshots so bookmarks load immediately on mount and stay synced between cards, detail modals, navbar badges, and the Saved Items drawer.
- **`orderStorage.js` (`baku_trade_orders_v1`)**: Normalizes completed orders from either live Commerce.js responses or demo checkout into structured receipts with order references, ISO timestamps, shipping destinations, line items, and totals.

### Checkout & Stripe Resilience (`src/components/CheckoutForm/`)
- Safely guards `loadStripe()` when `REACT_APP_STRIPE_PUBLIC_KEY` is absent and surfaces inline `CardElement` validation errors without crashing.
- Prevents post-checkout token regeneration loops after `refreshCart()` clears the active cart.
- Integrates `OrderReceipt` directly into the final checkout step with one-click navigation to **Order History** (`/orders`).

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **UI Framework** | React 17, React Router DOM v5 |
| **Component Library & Styling** | Material-UI v4 (`@material-ui/core`, `@material-ui/icons`), `makeStyles` CSS-in-JS |
| **Typography** | Plus Jakarta Sans & DM Sans (Google Fonts) with `tabular-nums` alignment |
| **Commerce & Payments** | `@chec/commerce.js`, `@stripe/react-stripe-js`, `@stripe/stripe-js` |
| **Forms & Validation** | `react-hook-form` |
| **Client Persistence** | Browser `localStorage` for Cart, Wishlist, and Order History |

---

## Project Structure

```text
src/
├── assets/
│   ├── commerce.png
│   └── images/                  # Curated studio product photography (4:3)
├── components/
│   ├── Cart/
│   │   ├── Cart.jsx             # Dedicated /cart page view
│   │   ├── CartDrawer.jsx       # Slide-over shopping cart drawer
│   │   └── CartItem/            # Line item controls
│   ├── CheckoutForm/
│   │   ├── AddressForm.jsx      # Shipping address & dynamic locale selectors
│   │   ├── PaymentForm.jsx      # Stripe CardElement + Demo Checkout support
│   │   ├── Review.jsx           # Pre-payment order summary
│   │   └── Checkout/            # Multi-step checkout container & confirmation
│   ├── Navbar/                  # Single-row navigation with Saved & Cart badges
│   ├── Orders/
│   │   ├── OrderHistory.jsx     # /orders view with expandable receipts
│   │   └── OrderReceipt.jsx     # Shared confirmation & history receipt layout
│   ├── Wishlist/
│   │   └── WishlistDrawer.jsx   # Slide-over Saved Items drawer
│   └── products/
│       ├── ProductCatalog.jsx   # Search, filter, sort, and responsive grid
│       ├── ProductDetailModal.jsx
│       └── Product/             # Individual product card with bookmark toggle
├── lib/
│   ├── commerc.js               # Commerce.js client with resilient local fallback
│   ├── orderStorage.js          # Order normalization & localStorage persistence
│   └── wishlistStorage.js       # Wishlist localStorage helpers
└── App.js                       # ThemeProvider, routing, and top-level state
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables (Optional)
Copy `.env.example` to `.env` if you want to connect live Commerce.js and Stripe keys. If left unset, the app automatically runs in full-featured demo mode using the built-in catalog and demo checkout.

```env
REACT_APP_CHEC_PUBLIC_KEY=your_chec_public_key
REACT_APP_STRIPE_PUBLIC_KEY=your_stripe_publishable_key
```

### 3. Run Locally
```bash
npm run dev
```
The development server runs at `http://localhost:3000`.

### 4. Lint & Production Build
```bash
npm run lint
npm run build
```
