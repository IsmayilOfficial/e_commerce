import React, { useState, useEffect } from 'react';
import { InputLabel, Select, MenuItem, Button, Grid, Typography } from '@material-ui/core';
import { useForm, FormProvider } from 'react-hook-form';
import { Link } from 'react-router-dom';

import { commerce } from '../../lib/commerc';
import FormInput from './CustomTextField';

const AddressForm = ({ checkoutToken, test }) => {
  const [shippingCountries, setShippingCountries] = useState({});
  const [shippingCountry, setShippingCountry] = useState('');
  const [shippingSubdivisions, setShippingSubdivisions] = useState({});
  const [shippingSubdivision, setShippingSubdivision] = useState('');
  const [shippingOptions, setShippingOptions] = useState([]);
  const [shippingOption, setShippingOption] = useState('');
  const methods = useForm();
  const tokenId = checkoutToken.id;

  useEffect(() => {
    let active = true;
    const loadCountries = async () => {
      const { countries } = await commerce.services.localeListShippingCountries(tokenId);
      if (!active) return;
      setShippingCountries(countries || {});
      const firstCode = Object.keys(countries || {})[0] || '';
      setShippingCountry(firstCode);
    };
    loadCountries();
    return () => {
      active = false;
    };
  }, [tokenId]);

  useEffect(() => {
    if (!shippingCountry) return undefined;
    let active = true;
    const loadSubdivisions = async () => {
      const { subdivisions } = await commerce.services.localeListSubdivisions(shippingCountry);
      if (!active) return;
      setShippingSubdivisions(subdivisions || {});
      const firstSub = Object.keys(subdivisions || {})[0] || '';
      setShippingSubdivision(firstSub);
    };
    loadSubdivisions();
    return () => {
      active = false;
    };
  }, [shippingCountry]);

  useEffect(() => {
    if (!shippingSubdivision || !shippingCountry) return undefined;
    let active = true;
    const loadOptions = async () => {
      const options = await commerce.checkout.getShippingOptions(tokenId, {
        country: shippingCountry,
        region: shippingSubdivision,
      });
      if (!active) return;
      const list = Array.isArray(options) ? options : [];
      setShippingOptions(list);
      setShippingOption(list[0] ? list[0].id : '');
    };
    loadOptions();
    return () => {
      active = false;
    };
  }, [tokenId, shippingCountry, shippingSubdivision]);

  const handleFormSubmit = (data) => {
    const selectedOptionObj = shippingOptions.find((opt) => opt.id === shippingOption) || null;
    test({
      ...data,
      shippingCountry,
      shippingSubdivision,
      shippingOption,
      shippingOptionLabel: selectedOptionObj ? selectedOptionObj.description : 'Standard Shipping',
      shippingCostRaw:
        selectedOptionObj && selectedOptionObj.price && typeof selectedOptionObj.price.raw === 'number'
          ? selectedOptionObj.price.raw
          : 0,
    });
  };

  return (
    <>
      <Typography variant="h6" gutterBottom>
        Shipping address
      </Typography>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(handleFormSubmit)}>
          <Grid container spacing={3}>
            <FormInput required name="firstName" label="First name" />
            <FormInput required name="lastName" label="Last name" />
            <FormInput required name="address1" label="Address line 1" />
            <FormInput required name="email" label="Email" />
            <FormInput required name="city" label="City" />
            <FormInput required name="zip" label="Zip / Postal code" />
            <Grid item xs={12} sm={6}>
              <InputLabel>Shipping Country</InputLabel>
              <Select
                value={shippingCountry}
                fullWidth
                onChange={(e) => setShippingCountry(e.target.value)}
              >
                {Object.entries(shippingCountries).map(([code, name]) => (
                  <MenuItem key={code} value={code}>
                    {name}
                  </MenuItem>
                ))}
              </Select>
            </Grid>
            <Grid item xs={12} sm={6}>
              <InputLabel>Shipping Subdivision</InputLabel>
              <Select
                value={shippingSubdivision}
                fullWidth
                onChange={(e) => setShippingSubdivision(e.target.value)}
              >
                {Object.entries(shippingSubdivisions).map(([code, name]) => (
                  <MenuItem key={code} value={code}>
                    {name}
                  </MenuItem>
                ))}
              </Select>
            </Grid>
            <Grid item xs={12} sm={6}>
              <InputLabel>Shipping Options</InputLabel>
              <Select
                value={shippingOption}
                fullWidth
                onChange={(e) => setShippingOption(e.target.value)}
              >
                {shippingOptions.map((option) => (
                  <MenuItem key={option.id} value={option.id}>
                    {option.description} — ({option.price.formatted_with_symbol})
                  </MenuItem>
                ))}
              </Select>
            </Grid>
          </Grid>
          <br />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
            <Button component={Link} variant="outlined" to="/cart" style={{ textTransform: 'none' }}>
              Back to Cart
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              style={{ textTransform: 'none', fontWeight: 600 }}
            >
              Next
            </Button>
          </div>
        </form>
      </FormProvider>
    </>
  );
};

export default AddressForm;