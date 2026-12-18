import React from 'react';
import { Typography, List, ListItem, ListItemText, Divider } from '@material-ui/core';
import { useTheme } from '@material-ui/core/styles';

import PromoCodeInput from '../Cart/PromoCodeInput';

const Review = ({
  checkoutToken,
  totals,
  shippingLabel = 'Standard Shipping',
  appliedPromo = null,
  onApplyPromo,
  onRemovePromo,
}) => {
  const theme = useTheme();
  const lineItems = (checkoutToken && checkoutToken.live && checkoutToken.live.line_items) || [];

  return (
    <>
      <Typography variant="h6" gutterBottom>
        Order summary
      </Typography>
      <List disablePadding>
        {lineItems.map((product) => {
          const secondaryParts = [
            product.variant_label,
            `Qty: ${product.quantity}`,
          ]
            .filter(Boolean)
            .join(' · ');
          return (
            <ListItem
              style={{ padding: '10px 0' }}
              key={product.id || product.name}
            >
              <ListItemText primary={product.name} secondary={secondaryParts} />
              <Typography variant="body2" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {product.line_total.formatted_with_symbol}
              </Typography>
            </ListItem>
          );
        })}
      </List>

      <div style={{ margin: '14px 0 16px' }}>
        <PromoCodeInput
          appliedPromo={appliedPromo}
          onApplyPromo={onApplyPromo}
          onRemovePromo={onRemovePromo}
          showLabel={false}
          inputId="checkout-promo-input"
        />
      </div>

      <Divider />

      <List disablePadding style={{ marginTop: 8 }}>
        <ListItem style={{ padding: '6px 0' }}>
          <ListItemText
            primary="Subtotal"
            primaryTypographyProps={{ variant: 'body2', color: 'textSecondary' }}
          />
          <Typography variant="body2" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {totals.subtotal.formatted_with_symbol}
          </Typography>
        </ListItem>

        {totals.discount.raw > 0 && appliedPromo && (
          <ListItem style={{ padding: '6px 0' }}>
            <ListItemText
              primary={`Discount (${appliedPromo.code})`}
              primaryTypographyProps={{
                variant: 'body2',
                style: { color: theme.custom.colors.success, fontWeight: 600 },
              }}
            />
            <Typography
              variant="body2"
              style={{
                color: theme.custom.colors.success,
                fontWeight: 600,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              -{totals.discount.formatted_with_symbol}
            </Typography>
          </ListItem>
        )}

        <ListItem style={{ padding: '6px 0' }}>
          <ListItemText
            primary={shippingLabel}
            primaryTypographyProps={{ variant: 'body2', color: 'textSecondary' }}
          />
          <Typography variant="body2" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {totals.shipping.raw === 0 ? 'Free' : totals.shipping.formatted_with_symbol}
          </Typography>
        </ListItem>

        <ListItem style={{ padding: '12px 0 8px' }}>
          <ListItemText
            primary="Total"
            primaryTypographyProps={{ style: { fontWeight: 600 } }}
          />
          <Typography
            variant="subtitle1"
            style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}
          >
            {totals.total.formatted_with_symbol}
          </Typography>
        </ListItem>
      </List>
    </>
  );
};

export default Review;