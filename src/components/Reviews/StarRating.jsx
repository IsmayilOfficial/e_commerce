import React from 'react';
import { Star, StarHalf, StarBorder } from '@material-ui/icons';
import { makeStyles } from '@material-ui/core/styles';

const useStyles = makeStyles((theme) => ({
  root: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1.5,
    color: '#F59E0B',
    verticalAlign: 'middle',
    flexShrink: 0,
  },
  emptyStar: {
    color: theme.custom.colors.inkMuted,
    opacity: 0.42,
  },
}));

const StarRating = ({ value = 0, size = 16, max = 5, className = '', ariaLabel }) => {
  const classes = useStyles();
  const safeValue = Math.max(0, Math.min(max, Number(value) || 0));
  const label = ariaLabel || `${safeValue.toFixed(1)} out of ${max} stars`;

  return (
    <span className={`${classes.root} ${className}`} role="img" aria-label={label}>
      {Array.from({ length: max }, (_, idx) => {
        const starIndex = idx + 1;
        if (safeValue >= starIndex - 0.25) {
          return <Star key={starIndex} style={{ fontSize: size }} aria-hidden="true" />;
        }
        if (safeValue >= starIndex - 0.75) {
          return <StarHalf key={starIndex} style={{ fontSize: size }} aria-hidden="true" />;
        }
        return (
          <StarBorder
            key={starIndex}
            className={classes.emptyStar}
            style={{ fontSize: size }}
            aria-hidden="true"
          />
        );
      })}
    </span>
  );
};

export default StarRating;
