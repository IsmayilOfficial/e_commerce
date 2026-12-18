import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, FileCopyOutlined } from '@material-ui/icons';

import { PROMO_CODE } from '../../lib/promoBannerStorage';
import useStyles from './styles';

const Footer = ({ onOpenCart, onOpenWishlist }) => {
  const classes = useStyles();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
  }, []);

  const handleCopyPromo = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(PROMO_CODE);
      }
    } catch {
      // Clipboard may be restricted in sandboxed iframes
    }
    setCopied(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <footer className={classes.footer} aria-label="Storefront footer">
      <div className={classes.container}>
        <div className={classes.brandBlock}>
          <div className={classes.brandName}>Baku Trade</div>
          <p className={classes.brandCopy}>
            Curated everyday essentials across footwear, wireless audio, waxed canvas
            carry, timepieces, and tailored merino apparel.
          </p>
        </div>

        <div>
          <h3 className={classes.columnTitle}>Store</h3>
          <div className={classes.linkList}>
            <Link to="/" className={classes.footerLink}>
              Catalog
            </Link>
            <Link to="/orders" className={classes.footerLink}>
              Order History
            </Link>
            <Link to="/cart" className={classes.footerLink}>
              Full Cart
            </Link>
            <Link to="/checkout" className={classes.footerLink}>
              Checkout
            </Link>
          </div>
        </div>

        <div>
          <h3 className={classes.columnTitle}>Quick Access</h3>
          <div className={classes.linkList}>
            <button type="button" onClick={onOpenWishlist} className={classes.footerLink}>
              Saved Items
            </button>
            <button type="button" onClick={onOpenCart} className={classes.footerLink}>
              Shopping Cart
            </button>
          </div>
          <p className={classes.promoLine} style={{ marginTop: 14 }}>
            Save 20% at cart or checkout with code:
          </p>
          <button
            type="button"
            onClick={handleCopyPromo}
            className={classes.promoCopyBtn}
            aria-label={copied ? `Promo code ${PROMO_CODE} copied` : `Copy promo code ${PROMO_CODE}`}
          >
            <span>{copied ? 'COPIED' : PROMO_CODE}</span>
            {copied ? (
              <Check style={{ fontSize: 13 }} />
            ) : (
              <FileCopyOutlined style={{ fontSize: 12 }} />
            )}
          </button>
        </div>
      </div>

      <div className={classes.bottomBar}>
        <span>© {new Date().getFullYear()} Baku Trade. All rights reserved.</span>
        <span>Standard shipping free · Express shipping $15.00</span>
      </div>
    </footer>
  );
};

export default Footer;
