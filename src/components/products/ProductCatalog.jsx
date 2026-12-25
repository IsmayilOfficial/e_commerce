import React, { useMemo, useState } from 'react';
import {
  Grid,
  TextField,
  InputAdornment,
  IconButton,
  FormControl,
  Select,
  MenuItem,
  Button,
  Typography,
  CircularProgress,
} from '@material-ui/core';
import { Search, Close, ShowChart, CompareArrows } from '@material-ui/icons';

import Product from './Product/Product';
import ProductDetailModal from './ProductDetailModal';
import ProductCompareModal from './ProductCompareModal';
import CatalogTrendsPanel from './CatalogTrendsPanel';
import RecentlyViewedSection from './RecentlyViewedSection';
import {
  loadRecentlyViewed,
  recordRecentlyViewed,
  clearRecentlyViewed,
} from '../../lib/recentlyViewedStorage';
import { loadReviewSummariesMap } from '../../lib/reviewStorage';
import useStyles from './styles';

const MAX_COMPARE_ITEMS = 4;

const PRICE_RANGES = [
  { id: 'all', label: 'All prices' },
  { id: 'under_75', label: 'Under $75' },
  { id: '75_150', label: '$75 – $150' },
  { id: 'over_150', label: '$150 and above' },
];

const SORT_OPTIONS = [
  { id: 'featured', label: 'Featured' },
  { id: 'price_asc', label: 'Price: Low to High' },
  { id: 'price_desc', label: 'Price: High to Low' },
  { id: 'name_asc', label: 'Name: A–Z' },
];

const stripHtml = (html) => (html ? html.replace(/<[^>]+>/g, '').trim() : '');

const getProductPrice = (product) => {
  if (product.price && typeof product.price.raw === 'number') {
    return product.price.raw;
  }
  if (product.price && product.price.formatted) {
    const parsed = parseFloat(String(product.price.formatted).replace(/[^0-9.]/g, ''));
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
};

const isProductInStock = (product) => {
  if (!product.inventory || !product.inventory.managed) return true;
  if (typeof product.inventory.available !== 'number') return true;
  return product.inventory.available > 0;
};

const ProductCatalog = ({
  products = [],
  onAddToCart,
  loading = false,
  error = '',
  onRetry,
  wishlistIds = [],
  onToggleWishlist,
}) => {
  const classes = useStyles();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [showPriceTrends, setShowPriceTrends] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedInitialVariant, setSelectedInitialVariant] = useState(null);
  const [compareIds, setCompareIds] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [recentlyViewedEntries, setRecentlyViewedEntries] = useState(() => loadRecentlyViewed());
  const [reviewSummaries, setReviewSummaries] = useState(() => loadReviewSummariesMap());

  const handleReviewsChange = (changedProductId, summary) => {
    if (!changedProductId) return;
    setReviewSummaries((prev) => ({
      ...prev,
      [changedProductId]: summary,
    }));
  };

  const categories = useMemo(() => {
    const categoryMap = new Map();
    products.forEach((product) => {
      if (Array.isArray(product.categories)) {
        product.categories.forEach((cat) => {
          if (cat && cat.name && !categoryMap.has(cat.slug || cat.name)) {
            categoryMap.set(cat.slug || cat.name, {
              id: cat.slug || cat.name,
              label: cat.name,
            });
          }
        });
      }
    });
    return [{ id: 'all', label: 'All' }, ...Array.from(categoryMap.values())];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = products.filter((product) => {
      if (selectedCategory !== 'all') {
        const productCats = Array.isArray(product.categories)
          ? product.categories.map((c) => c.slug || c.name)
          : [];
        if (!productCats.includes(selectedCategory)) {
          return false;
        }
      }

      if (inStockOnly && !isProductInStock(product)) {
        return false;
      }

      const price = getProductPrice(product);
      if (priceRange === 'under_75' && price >= 75) return false;
      if (priceRange === '75_150' && (price < 75 || price > 150)) return false;
      if (priceRange === 'over_150' && price <= 150) return false;

      if (query) {
        const nameMatch = (product.name || '').toLowerCase().includes(query);
        const descMatch = stripHtml(product.description).toLowerCase().includes(query);
        const catMatch = Array.isArray(product.categories)
          ? product.categories.some((c) => (c.name || '').toLowerCase().includes(query))
          : false;
        if (!nameMatch && !descMatch && !catMatch) {
          return false;
        }
      }

      return true;
    });

    const sorted = [...filtered];
    if (sortBy === 'price_asc') {
      sorted.sort((a, b) => getProductPrice(a) - getProductPrice(b));
    } else if (sortBy === 'price_desc') {
      sorted.sort((a, b) => getProductPrice(b) - getProductPrice(a));
    } else if (sortBy === 'name_asc') {
      sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }

    return sorted;
  }, [products, searchQuery, selectedCategory, priceRange, sortBy, inStockOnly]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    priceRange !== 'all' ||
    sortBy !== 'featured' ||
    inStockOnly;

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setPriceRange('all');
    setSortBy('featured');
    setInStockOnly(false);
  };

  const compareProducts = useMemo(
    () =>
      compareIds
        .map((id) => products.find((p) => p.id === id))
        .filter(Boolean),
    [compareIds, products]
  );

  const handleToggleCompare = (product) => {
    if (!product || !product.id) return;
    setCompareIds((prev) => {
      if (prev.includes(product.id)) {
        return prev.filter((id) => id !== product.id);
      }
      if (prev.length >= MAX_COMPARE_ITEMS) {
        return prev;
      }
      return [...prev, product.id];
    });
  };

  const handleRemoveFromCompare = (productId) => {
    setCompareIds((prev) => prev.filter((id) => id !== productId));
  };

  const handleClearCompare = () => {
    setCompareIds([]);
    setCompareOpen(false);
  };

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedEntries
        .map((entry) => products.find((p) => p.id === entry.id))
        .filter(Boolean),
    [recentlyViewedEntries, products]
  );

  const handleSelectProduct = (product, initialVariant = null) => {
    setSelectedProduct(product);
    setSelectedInitialVariant(initialVariant || null);
    if (product && product.id) {
      setRecentlyViewedEntries(recordRecentlyViewed(product));
    }
  };

  const handleClearRecentlyViewed = () => {
    setRecentlyViewedEntries(clearRecentlyViewed());
  };

  return (
    <main className={classes.content}>
      <div className={classes.toolbar} />
      <div
        className={`${classes.container} ${
          compareProducts.length > 0 ? classes.containerWithTray : ''
        }`}
      >
        <section className={classes.headerSection} aria-label="Catalog overview">
          <div>
            <h1 className={classes.heading}>Product Catalog</h1>
            <p className={classes.subtitle}>
              Browse footwear, wireless audio, carry essentials, and tailored apparel.
            </p>
          </div>
          {!loading && !error && (
            <Typography className={classes.resultCount} component="div">
              Showing {filteredProducts.length} of {products.length}{' '}
              {products.length === 1 ? 'item' : 'items'}
            </Typography>
          )}
        </section>

        <section className={classes.controlsPanel} aria-label="Search and filter products">
          <div className={classes.topControlsRow}>
            <TextField
              variant="outlined"
              placeholder="Search products by name, category, or keyword"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={classes.searchInput}
              inputProps={{ 'aria-label': 'Search products' }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search fontSize="small" className={classes.searchIcon} />
                  </InputAdornment>
                ),
                endAdornment: searchQuery ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      aria-label="Clear search"
                      onClick={() => setSearchQuery('')}
                    >
                      <Close fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
            />

            <FormControl variant="outlined" className={classes.selectControl}>
              <Select
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                inputProps={{ 'aria-label': 'Filter by price range' }}
              >
                {PRICE_RANGES.map((range) => (
                  <MenuItem key={range.id} value={range.id}>
                    {range.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl variant="outlined" className={classes.selectControl}>
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                inputProps={{ 'aria-label': 'Sort products' }}
              >
                {SORT_OPTIONS.map((option) => (
                  <MenuItem key={option.id} value={option.id}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>

          <div className={classes.categoryRow}>
            <div className={classes.categoryGroup} role="group" aria-label="Filter by category">
              {categories.map((cat) => {
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    aria-pressed={isActive}
                    className={`${classes.categoryButton} ${
                      isActive ? classes.categoryButtonActive : ''
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className={classes.secondaryActions}>
              <button
                type="button"
                onClick={() => setInStockOnly((prev) => !prev)}
                aria-pressed={inStockOnly}
                className={`${classes.stockToggleButton} ${
                  inStockOnly ? classes.stockToggleActive : ''
                }`}
              >
                In stock only
              </button>

              <button
                type="button"
                onClick={() => setShowPriceTrends((prev) => !prev)}
                aria-pressed={showPriceTrends}
                className={`${classes.trendToggleButton} ${
                  showPriceTrends ? classes.stockToggleActive : ''
                }`}
              >
                <ShowChart style={{ fontSize: 16 }} />
                <span>Price Trends</span>
              </button>

              {compareProducts.length >= 2 && (
                <button
                  type="button"
                  onClick={() => setCompareOpen(true)}
                  className={classes.compareToolbarBtn}
                >
                  <CompareArrows style={{ fontSize: 16 }} />
                  <span>Compare ({compareProducts.length})</span>
                </button>
              )}

              {hasActiveFilters && (
                <Button
                  type="button"
                  onClick={handleResetFilters}
                  className={classes.resetButton}
                >
                  Reset filters
                </Button>
              )}
            </div>
          </div>
        </section>

        {loading ? (
          <div className={classes.stateContainer} role="status" aria-live="polite">
            <CircularProgress size={32} color="primary" style={{ marginBottom: 16 }} />
            <Typography className={classes.stateTitle}>Loading catalog</Typography>
            <Typography className={classes.stateBody}>
              Fetching current product inventory...
            </Typography>
          </div>
        ) : error ? (
          <div className={classes.stateContainer} role="alert">
            <Typography className={classes.stateTitle}>Unable to load catalog</Typography>
            <Typography className={classes.stateBody}>{error}</Typography>
            {onRetry && (
              <Button
                type="button"
                variant="contained"
                onClick={onRetry}
                className={classes.retryBtn}
              >
                Try again
              </Button>
            )}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className={classes.stateContainer}>
            <Typography className={classes.stateTitle}>No matching products</Typography>
            <Typography className={classes.stateBody}>
              {hasActiveFilters
                ? 'Try adjusting your search query, category, or price filters.'
                : 'No products are currently available in the catalog.'}
            </Typography>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="outlined"
                onClick={handleResetFilters}
                className={classes.resetOutlinedBtn}
              >
                Reset filters
              </Button>
            )}
          </div>
        ) : (
          <>
            {showPriceTrends && (
              <CatalogTrendsPanel
                products={filteredProducts}
                onSelectProduct={handleSelectProduct}
              />
            )}
            <Grid container spacing={4}>
              {filteredProducts.map((product) => (
                <Grid item key={product.id} xs={12} sm={6} md={4}>
                  <Product
                    product={product}
                    onAddToCart={onAddToCart}
                    onSelectProduct={handleSelectProduct}
                    isSaved={wishlistIds.includes(product.id)}
                    onToggleWishlist={onToggleWishlist}
                    isCompared={compareIds.includes(product.id)}
                    compareDisabled={compareIds.length >= MAX_COMPARE_ITEMS}
                    onToggleCompare={handleToggleCompare}
                    ratingSummary={reviewSummaries[product.id] || null}
                  />
                </Grid>
              ))}
            </Grid>
          </>
        )}

        {!loading && !error && (
          <RecentlyViewedSection
            products={recentlyViewedProducts}
            onSelectProduct={handleSelectProduct}
            onClearHistory={handleClearRecentlyViewed}
            variant="catalog"
          />
        )}
      </div>

      {compareProducts.length > 0 && (
        <aside className={classes.compareTray} aria-label="Product comparison tray">
          <div className={classes.compareTrayLeft}>
            <div className={classes.compareTrayCount}>
              {compareProducts.length}/{MAX_COMPARE_ITEMS} selected
            </div>
            <div className={classes.compareChipsRow}>
              {compareProducts.map((item) => (
                <div key={item.id} className={classes.compareChip}>
                  <span className={classes.compareChipName}>{item.name}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFromCompare(item.id)}
                    className={classes.compareChipRemove}
                    aria-label={`Remove ${item.name} from comparison`}
                  >
                    <Close style={{ fontSize: 14 }} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className={classes.compareTrayActions}>
            <Button
              type="button"
              onClick={handleClearCompare}
              className={classes.compareClearBtn}
            >
              Clear
            </Button>
            <Button
              type="button"
              variant="contained"
              disabled={compareProducts.length < 2}
              onClick={() => setCompareOpen(true)}
              className={classes.compareNowBtn}
            >
              {compareProducts.length < 2
                ? 'Select 1 more'
                : `Compare (${compareProducts.length})`}
            </Button>
          </div>
        </aside>
      )}

      <ProductDetailModal
        product={selectedProduct}
        initialVariant={selectedInitialVariant}
        allProducts={products}
        open={Boolean(selectedProduct)}
        onClose={() => {
          setSelectedProduct(null);
          setSelectedInitialVariant(null);
        }}
        onSelectProduct={handleSelectProduct}
        onAddToCart={onAddToCart}
        isSaved={Boolean(selectedProduct && wishlistIds.includes(selectedProduct.id))}
        onToggleWishlist={onToggleWishlist}
        recentlyViewedProducts={recentlyViewedProducts}
        onClearRecentlyViewed={handleClearRecentlyViewed}
        onReviewsChange={handleReviewsChange}
      />

      <ProductCompareModal
        products={compareProducts}
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        onRemoveProduct={handleRemoveFromCompare}
        onClearAll={handleClearCompare}
        onAddToCart={onAddToCart}
        onInspectProduct={handleSelectProduct}
        wishlistIds={wishlistIds}
        onToggleWishlist={onToggleWishlist}
      />
    </main>
  );
};

export default ProductCatalog;
