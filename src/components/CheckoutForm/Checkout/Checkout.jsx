import React, { useState, useEffect } from 'react';
import {
  CssBaseline,
  Paper,
  Stepper,
  Step,
  StepLabel,
  Typography,
  CircularProgress,
  Button,
} from '@material-ui/core';
import { Link, useHistory } from 'react-router-dom';

import { commerce } from '../../../lib/commerc';
import AddressForm from '../AddressForm';
import PaymentForm from '../PaymentForm';
import OrderReceipt from '../../Orders/OrderReceipt';
import useStyles from './styles';

const steps = ['Shipping address', 'Payment details'];

const Checkout = ({
  cart,
  onCaptureCheckout,
  order,
  error,
  appliedPromo = null,
  onApplyPromo,
  onRemovePromo,
}) => {
  const [checkoutToken, setCheckoutToken] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const [shippingData, setShippingData] = useState({});
  const classes = useStyles();
  const history = useHistory();

  const nextStep = () => setActiveStep((prevActiveStep) => prevActiveStep + 1);
  const backStep = () => setActiveStep((prevActiveStep) => prevActiveStep - 1);

  useEffect(() => {
    if (cart.id && cart.line_items && cart.line_items.length > 0 && activeStep === 0 && !checkoutToken) {
      let active = true;
      const generateToken = async () => {
        try {
          const token = await commerce.checkout.generateToken(cart.id, { type: 'cart' });
          if (active) setCheckoutToken(token);
        } catch {
          if (active) history.push('/');
        }
      };

      generateToken();
      return () => {
        active = false;
      };
    }
    return undefined;
  }, [cart.id, cart.line_items, activeStep, checkoutToken, history]);

  const handleShippingSubmit = (data) => {
    setShippingData(data);
    nextStep();
  };

  let Confirmation = () =>
    order && order.customer_reference ? (
      <OrderReceipt order={order} showNavigationActions />
    ) : (
      <div className={classes.spinner}>
        <CircularProgress />
      </div>
    );

  if (error) {
    Confirmation = () => (
      <>
        <Typography variant="h5">Error: {error}</Typography>
        <br />
        <Button component={Link} variant="outlined" type="button" to="/">
          Back to home
        </Button>
      </>
    );
  }

  const Form = () =>
    activeStep === 0 ? (
      <AddressForm checkoutToken={checkoutToken} test={handleShippingSubmit} />
    ) : (
      <PaymentForm
        checkoutToken={checkoutToken}
        nextStep={nextStep}
        backStep={backStep}
        shippingData={shippingData}
        onCaptureCheckout={onCaptureCheckout}
        appliedPromo={appliedPromo}
        onApplyPromo={onApplyPromo}
        onRemovePromo={onRemovePromo}
      />
    );

  return (
    <div style={{ flexGrow: 1, width: '100%' }}>
      <CssBaseline />
      <div className={classes.toolbar} />
      <main className={classes.layout}>
        <Paper className={classes.paper}>
          <Typography variant="h4" align="center" style={{ fontWeight: 700, letterSpacing: '-0.02em' }}>
            Checkout
          </Typography>
          <Stepper activeStep={activeStep} className={classes.stepper}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
          {activeStep === steps.length ? (
            <Confirmation />
          ) : checkoutToken ? (
            <Form />
          ) : cart.line_items && cart.line_items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <Typography color="textSecondary" gutterBottom>
                Your cart is empty. Add items before checking out.
              </Typography>
              <Button component={Link} to="/" variant="contained" color="primary" style={{ textTransform: 'none', marginTop: 12 }}>
                Browse Catalog
              </Button>
            </div>
          ) : (
            <div className={classes.spinner}>
              <CircularProgress />
            </div>
          )}
        </Paper>
      </main>
    </div>
  );
};

export default Checkout;