import React, { useState } from 'react';
import { TextField, Button } from '@material-ui/core';
import { LocalOfferOutlined } from '@material-ui/icons';

import { validatePromoCode } from '../../lib/promoCode';
import useStyles from './promoCodeStyles';

const PromoCodeInput = ({
  appliedPromo = null,
  onApplyPromo,
  onRemovePromo,
  showLabel = true,
  inputId = 'promo-code-input',
}) => {
  const classes = useStyles();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = validatePromoCode(code);
    if (!result.valid) {
      setError(result.error);
      return;
    }
    setError('');
    setCode('');
    if (onApplyPromo) {
      onApplyPromo(result.promo);
    }
  };

  if (appliedPromo) {
    return (
      <div className={classes.wrapper}>
        {showLabel && <div className={classes.label}>Promo code</div>}
        <div className={classes.appliedRow} role="status">
          <div className={classes.appliedInfo}>
            <LocalOfferOutlined style={{ fontSize: 15, flexShrink: 0 }} />
            <span className={classes.appliedCode}>{appliedPromo.code}</span>
            <span className={classes.appliedDesc}>{appliedPromo.percent}% off</span>
          </div>
          {onRemovePromo && (
            <Button
              type="button"
              className={classes.removeBtn}
              onClick={onRemovePromo}
              aria-label={`Remove promo code ${appliedPromo.code}`}
            >
              Remove
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form className={classes.wrapper} onSubmit={handleSubmit} noValidate>
      {showLabel && (
        <label htmlFor={inputId} className={classes.label}>
          Promo code
        </label>
      )}
      <div className={classes.formRow}>
        <TextField
          id={inputId}
          variant="outlined"
          size="small"
          placeholder="Enter code (e.g. WINTER20)"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            if (error) setError('');
          }}
          className={classes.input}
          inputProps={{ 'aria-label': 'Promo code' }}
        />
        <Button type="submit" variant="outlined" className={classes.applyBtn}>
          Apply
        </Button>
      </div>
      {error && (
        <div className={classes.errorText} role="alert">
          {error}
        </div>
      )}
    </form>
  );
};

export default PromoCodeInput;
