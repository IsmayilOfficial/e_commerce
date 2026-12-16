import React from 'react';
import ProductCatalog from './ProductCatalog';

const Products = ({ products, onAddToCart, loading, error, onRetry }) => (
  <ProductCatalog
    products={products}
    onAddToCart={onAddToCart}
    loading={loading}
    error={error}
    onRetry={onRetry}
  />
);

export default Products;