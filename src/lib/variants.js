export const getProductVariants = (product) => {
  const rawVariants = product && product.variants;
  const colors =
    rawVariants && Array.isArray(rawVariants.colors) ? rawVariants.colors : [];
  const sizes =
    rawVariants && Array.isArray(rawVariants.sizes) ? rawVariants.sizes : [];
  return { colors, sizes };
};

export const hasVariants = (product) => {
  const { colors, sizes } = getProductVariants(product);
  return colors.length > 0 || sizes.length > 0;
};

export const getColorHex = (product, colorName) => {
  if (!colorName) return null;
  const { colors } = getProductVariants(product);
  const match = colors.find((c) => c && c.name === colorName);
  return match ? match.hex || null : null;
};

export const getDefaultVariant = (product) => {
  const { colors, sizes } = getProductVariants(product);
  const firstColor = colors.length > 0 ? colors[0] : null;
  return {
    color: firstColor ? firstColor.name : null,
    colorHex: firstColor ? firstColor.hex || null : null,
    size: sizes.length > 0 ? sizes[0] : null,
  };
};

export const resolveVariant = (product, selectedVariant = null) => {
  const { colors, sizes } = getProductVariants(product);
  if (colors.length === 0 && sizes.length === 0) {
    return null;
  }

  const defaults = getDefaultVariant(product);
  const requestedColor = selectedVariant && selectedVariant.color;
  const colorObj =
    colors.find((c) => c && c.name === requestedColor) ||
    colors.find((c) => c && c.name === defaults.color) ||
    null;

  const requestedSize = selectedVariant && selectedVariant.size;
  const resolvedSize = sizes.includes(requestedSize)
    ? requestedSize
    : defaults.size;

  return {
    color: colorObj ? colorObj.name : null,
    colorHex: colorObj
      ? colorObj.hex || null
      : (selectedVariant && selectedVariant.colorHex) || null,
    size: resolvedSize || null,
  };
};

export const buildVariantLabel = (variant) =>
  [variant && variant.color, variant && variant.size]
    .filter(Boolean)
    .join(' · ');

export const normalizeVariantKey = (value) =>
  String(value || 'std')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_');

export const buildVariantLineItemId = (productId, variant) => {
  const label = buildVariantLabel(variant);
  if (!label) return `item_${productId}`;
  return `item_${productId}_${normalizeVariantKey(
    variant.color
  )}_${normalizeVariantKey(variant.size)}`;
};
