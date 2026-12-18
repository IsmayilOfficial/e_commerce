import React, { useMemo, useState } from 'react';
import { Typography, Button, Divider } from '@material-ui/core';
import { useTheme } from '@material-ui/core/styles';
import { Elements, CardElement, ElementsConsumer } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';

import { calculateOrderTotals } from '../../lib/promoCode';
import Review from './Review';

const stripeKey = process.env.REACT_APP_STRIPE_PUBLIC_KEY;
const stripePromise = stripeKey ? loadStripe(stripeKey) : null;

const PaymentForm = ({
  checkoutToken,
  nextStep,
  backStep,
  shippingData,
  onCaptureCheckout,
  appliedPromo = null,
  onApplyPromo,
  onRemovePromo,
}) => {
  const theme = useTheme();
  const [paymentError, setPaymentError] = useState('');

  const subtotalRaw =
    (checkoutToken &&
      checkoutToken.live &&
      checkoutToken.live.subtotal &&
      checkoutToken.live.subtotal.raw) ||
    0;
  const shippingRaw =
    shippingData && typeof shippingData.shippingCostRaw === 'number'
      ? shippingData.shippingCostRaw
      : 0;
  const shippingLabel =
    (shippingData && shippingData.shippingOptionLabel) || 'Standard Shipping';

  const totals = useMemo(
    () =>
      calculateOrderTotals({
        subtotalRaw,
        shippingRaw,
        promo: appliedPromo,
      }),
    [subtotalRaw, shippingRaw, appliedPromo]
  );

  const buildOrderPayload = (gateway, paymentMethodId) => ({
    line_items: checkoutToken.live.line_items,
    subtotal: totals.subtotal,
    totals,
    promo: appliedPromo ? { code: appliedPromo.code, percent: appliedPromo.percent } : null,
    customer: {
      firstname: shippingData.firstName,
      lastname: shippingData.lastName,
      email: shippingData.email,
    },
    shipping: {
      name: 'International',
      street: shippingData.address1,
      town_city: shippingData.city,
      county_state: shippingData.shippingSubdivision,
      postal_zip_code: shippingData.zip,
      country: shippingData.shippingCountry,
    },
    fulfillment: {
      shipping_method: shippingData.shippingOption,
      shipping_label: shippingLabel,
    },
    payment: {
      gateway,
      stripe: {
        payment_method_id: paymentMethodId,
      },
    },
  });

  const handleDemoOrder = async () => {
    setPaymentError('');
    const orderData = buildOrderPayload('demo', 'pm_mock_demo');
    await onCaptureCheckout(checkoutToken.id, orderData);
    nextStep();
  };

  const handleSubmit = async (event, elements, stripe) => {
    event.preventDefault();
    setPaymentError('');

    if (!stripeKey) {
      await handleDemoOrder();
      return;
    }

    if (!stripe || !elements) return;

    const cardElement = elements.getElement(CardElement);
    const { error, paymentMethod } = await stripe.createPaymentMethod({
      type: 'card',
      card: cardElement,
    });

    if (error) {
      setPaymentError(error.message || 'Please check your card details and try again.');
    } else {
      const orderData = buildOrderPayload('stripe', paymentMethod.id);
      await onCaptureCheckout(checkoutToken.id, orderData);
      nextStep();
    }
  };

  return (
    <>
      <Review
        checkoutToken={checkoutToken}
        totals={totals}
        shippingLabel={shippingLabel}
        appliedPromo={appliedPromo}
        onApplyPromo={onApplyPromo}
        onRemovePromo={onRemovePromo}
      />
      <Divider />
      <Typography variant="h6" gutterBottom style={{ margin: '20px 0 12px' }}>
        Payment method
      </Typography>

      {stripePromise ? (
        <Elements stripe={stripePromise}>
          <ElementsConsumer>
            {({ elements, stripe }) => (
              <form onSubmit={(e) => handleSubmit(e, elements, stripe)}>
                <div
                  style={{
                    padding: '12px 14px',
                    border: `1px solid ${theme.custom.colors.borderStrong}`,
                    borderRadius: 8,
                    backgroundColor: theme.custom.colors.surface,
                    transition: theme.custom.transition,
                  }}
                >
                  <CardElement
                    options={{
                      style: {
                        base: {
                          color: theme.custom.colors.ink,
                          fontSize: '15px',
                          '::placeholder': {
                            color: theme.custom.colors.inkMuted,
                          },
                        },
                        invalid: {
                          color: theme.custom.colors.danger,
                        },
                      },
                    }}
                  />
                </div>

                {paymentError && (
                  <Typography
                    variant="body2"
                    style={{ color: theme.custom.colors.danger, marginTop: 10 }}
                    role="alert"
                  >
                    {paymentError}
                  </Typography>
                )}

                <br />
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <Button variant="outlined" onClick={backStep} style={{ textTransform: 'none' }}>
                    Back
                  </Button>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <Button
                      type="button"
                      variant="outlined"
                      onClick={handleDemoOrder}
                      style={{ textTransform: 'none' }}
                    >
                      Complete Demo Order
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={!stripe}
                      color="primary"
                      style={{ textTransform: 'none', fontWeight: 600 }}
                    >
                      Pay {totals.total.formatted_with_symbol}
                    </Button>
                  </div>
                </div>
              </form>
            )}
          </ElementsConsumer>
        </Elements>
      ) : (
        <form onSubmit={(e) => handleSubmit(e, null, null)}>
          <Typography variant="body2" color="textSecondary" gutterBottom>
            Demo payment mode — submit below to generate your confirmation receipt.
          </Typography>
          <br />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button variant="outlined" onClick={backStep} style={{ textTransform: 'none' }}>
              Back
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              style={{ textTransform: 'none', fontWeight: 600 }}
            >
              Pay {totals.total.formatted_with_symbol}
            </Button>
          </div>
        </form>
      )}
    </>
  );
};

export default PaymentForm;