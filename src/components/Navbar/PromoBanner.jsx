import React, { useEffect, useRef, useState } from 'react';
import { IconButton } from '@material-ui/core';
import { Close, Check, FileCopyOutlined } from '@material-ui/icons';

import {
  PROMO_CODE,
  getPromoEndTime,
  getTimeRemaining,
} from '../../lib/promoBannerStorage';
import useStyles from './promoBannerStyles';

const pad2 = (value) => String(value).padStart(2, '0');

const PromoBanner = ({ onDismiss }) => {
  const classes = useStyles();
  const [endTime] = useState(() => getPromoEndTime());
  const [remaining, setRemaining] = useState(() => getTimeRemaining(endTime));
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setRemaining(getTimeRemaining(endTime));
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, [endTime]);

  const handleCopyCode = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(PROMO_CODE);
      }
    } catch {
      // Clipboard may be blocked in sandboxed frames; still show feedback
    }
    setCopied(true);
    if (copyTimerRef.current) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const formattedCountdown =
    remaining.days > 0
      ? `${pad2(remaining.days)}d ${pad2(remaining.hours)}h ${pad2(remaining.minutes)}m ${pad2(remaining.seconds)}s`
      : `${pad2(remaining.hours)}h ${pad2(remaining.minutes)}m ${pad2(remaining.seconds)}s`;

  return (
    <div
      className={classes.banner}
      role="region"
      aria-label="Seasonal promotion"
    >
      <div className={classes.inner}>
        <span className={classes.message}>
          <span className={classes.messageLong}>
            Seasonal Sale — Save 20% sitewide with code
          </span>
          <span className={classes.messageShort}>20% off with</span>
        </span>

        <button
          type="button"
          onClick={handleCopyCode}
          className={classes.codeBtn}
          aria-label={copied ? `Promo code ${PROMO_CODE} copied` : `Copy promo code ${PROMO_CODE}`}
          title={`Copy code ${PROMO_CODE}`}
        >
          <span>{copied ? 'COPIED' : PROMO_CODE}</span>
          {copied ? (
            <Check style={{ fontSize: 13 }} />
          ) : (
            <FileCopyOutlined style={{ fontSize: 12 }} />
          )}
        </button>

        <span aria-hidden="true" className={classes.separator}>·</span>

        <span className={classes.timer} aria-live="off" aria-label={`Offer ends in ${formattedCountdown}`}>
          <span className={classes.timerLabel}>Ends in</span>
          <span>{formattedCountdown}</span>
        </span>
      </div>

      <IconButton
        type="button"
        size="small"
        onClick={onDismiss}
        className={classes.dismissBtn}
        aria-label="Dismiss promotional banner"
      >
        <Close style={{ fontSize: 16 }} />
      </IconButton>
    </div>
  );
};

export default PromoBanner;
