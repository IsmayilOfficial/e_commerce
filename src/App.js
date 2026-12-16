import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { CssBaseline } from '@material-ui/core';
import { ThemeProvider } from '@material-ui/core/styles';
import { BrowserRouter as Router, Switch, Route } from 'react-router-dom';

import {
  Navbar,
  ProductCatalog,
  Cart,
  CartDrawer,
  WishlistDrawer,
  Checkout,
  OrderHistory,
} from './components';
import { createAppTheme, loadThemeMode, saveThemeMode } from './theme';
import { commerce } from './lib/commerc';
import { loadOrders, saveOrder, clearOrders, buildOrderRecord } from './lib/orderStorage';
import {
  loadWishlist,
  toggleWishlistItem,
  removeWishlistItem,
  clearWishlistStorage,
} from './lib/wishlistStorage';

const App = () => {
  const [themeMode, setThemeMode] = useState(() => loadThemeMode());
  const theme = useMemo(() => createAppTheme(themeMode), [themeMode]);
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');
  const [cart, setCart] = useState({});
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlist, setWishlist] = useState(() => loadWishlist());
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [order, setOrder] = useState({});
  const [orders, setOrders] = useState(() => loadOrders());
  const [errorMessage, setErrorMessage] = useState('');

  const handleToggleTheme = useCallback(() => {
    setThemeMode((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      saveThemeMode(next);
      return next;
    });
  }, []);

  const fetchProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError('');
    try {
      const response = await commerce.products.list();
      setProducts((response && response.data) || []);
    } catch (err) {
      setProductsError(err && err.message ? err.message : 'Unable to fetch products.');
    } finally {
      setProductsLoading(false);
    }
  }, []);

  const fetchCart = useCallback(async () => {
    try {
      setCart(await commerce.cart.retrieve());
    } catch (err) {
      console.warn('Unable to retrieve cart', err);
    }
  }, []);

  const handleAddToCart = async (productId, quantity = 1) => {
    const item = await commerce.cart.add(productId, quantity);
    setCart(item.cart);
    setCartOpen(true);
  };

  const handleUpdateCartQty = async (lineItemId, quantity) => {
    const response = await commerce.cart.update(lineItemId, { quantity });
    setCart(response.cart);
  };

  const handleRemoveFromCart = async (lineItemId) => {
    const response = await commerce.cart.remove(lineItemId);
    setCart(response.cart);
  };

  const handleEmptyCart = async () => {
    const response = await commerce.cart.empty();
    setCart(response.cart);
  };

  const refreshCart = async () => {
    const newCart = await commerce.cart.refresh();
    setCart(newCart);
  };

  const handleCaptureCheckout = async (checkoutTokenId, newOrder) => {
    setErrorMessage('');
    setOrder({});
    try {
      const incomingOrder = await commerce.checkout.capture(checkoutTokenId, newOrder);
      const savedRecord = buildOrderRecord(incomingOrder, newOrder);
      const updatedOrders = saveOrder(savedRecord);
      setOrders(updatedOrders);
      setOrder(savedRecord);
      await refreshCart();
    } catch (error) {
      setErrorMessage(
        (error && error.data && error.data.error && error.data.error.message) ||
          'Checkout failed. Please try again.'
      );
    }
  };

  const handleClearOrders = () => {
    setOrders(clearOrders());
  };

  const handleToggleWishlist = (product) => {
    setWishlist((prev) => toggleWishlistItem(prev, product));
  };

  const handleRemoveFromWishlist = (productId) => {
    setWishlist((prev) => removeWishlistItem(prev, productId));
  };

  const handleClearWishlist = () => {
    setWishlist(clearWishlistStorage());
  };

  const handleMoveAllWishlistToCart = async () => {
    const inStockItems = wishlist.filter(
      (item) =>
        !(
          item.inventory &&
          item.inventory.managed &&
          typeof item.inventory.available === 'number' &&
          item.inventory.available <= 0
        )
    );
    if (!inStockItems.length) return;

    let latestCart = cart;
    for (const item of inStockItems) {
      const result = await commerce.cart.add(item.id, 1);
      latestCart = result.cart;
      setWishlist((prev) => removeWishlistItem(prev, item.id));
    }
    setCart(latestCart);
    setWishlistOpen(false);
    setCartOpen(true);
  };

  const wishlistIds = useMemo(() => wishlist.map((item) => item.id), [wishlist]);

  useEffect(() => {
    fetchProducts();
    fetchCart();
  }, [fetchProducts, fetchCart]);

  return (
    <ThemeProvider theme={theme}>
      <Router>
        <div
          style={{
            display: 'flex',
            minHeight: '100vh',
            backgroundColor: theme.custom.colors.canvas,
            transition: theme.custom.transition,
          }}
        >
          <CssBaseline />
          <Navbar
            totalItems={cart.total_items}
            wishlistCount={wishlist.length}
            onOpenCart={() => setCartOpen(true)}
            onOpenWishlist={() => setWishlistOpen(true)}
            themeMode={themeMode}
            onToggleTheme={handleToggleTheme}
          />
          <CartDrawer
            open={cartOpen}
            onClose={() => setCartOpen(false)}
            cart={cart}
            onUpdateCartQty={handleUpdateCartQty}
            onRemoveFromCart={handleRemoveFromCart}
            onEmptyCart={handleEmptyCart}
          />
          <WishlistDrawer
            open={wishlistOpen}
            onClose={() => setWishlistOpen(false)}
            items={wishlist}
            onRemoveItem={handleRemoveFromWishlist}
            onAddToCart={handleAddToCart}
            onMoveAllToCart={handleMoveAllWishlistToCart}
            onClearWishlist={handleClearWishlist}
          />
          <Switch>
            <Route exact path="/">
              <ProductCatalog
                products={products}
                onAddToCart={handleAddToCart}
                loading={productsLoading}
                error={productsError}
                onRetry={fetchProducts}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
              />
            </Route>
            <Route exact path="/cart">
              <Cart
                cart={cart}
                onUpdateCartQty={handleUpdateCartQty}
                onRemoveFromCart={handleRemoveFromCart}
                onEmptyCart={handleEmptyCart}
              />
            </Route>
            <Route exact path="/orders">
              <OrderHistory orders={orders} onClearOrders={handleClearOrders} />
            </Route>
            <Route path="/checkout" exact>
              <Checkout
                cart={cart}
                order={order}
                onCaptureCheckout={handleCaptureCheckout}
                error={errorMessage}
              />
            </Route>
          </Switch>
        </div>
      </Router>
    </ThemeProvider>
  );
};

export default App;