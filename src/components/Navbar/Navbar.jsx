import React from 'react';
import { AppBar, IconButton, Badge, Typography, Toolbar } from '@material-ui/core';
import {
  ShoppingCart,
  FavoriteBorder,
  WbSunnyOutlined,
  NightsStayOutlined,
} from '@material-ui/icons';
import { Link } from 'react-router-dom';

import logo from '../../assets/commerce.png';
import useStyles from './styles';

const Navbar = ({
  totalItems,
  wishlistCount = 0,
  onOpenCart,
  onOpenWishlist,
  themeMode = 'light',
  onToggleTheme,
  topOffset = 0,
}) => {
  const classes = useStyles();
  const isDark = themeMode === 'dark';

  return (
    <AppBar
      position="fixed"
      className={classes.appBar}
      color="inherit"
      style={{ top: topOffset }}
    >
      <Toolbar className={classes.toolbar}>
        <Typography component={Link} to="/" variant="h6" className={classes.title} color="inherit">
          <img src={logo} alt="Baku Trade" className={classes.image} />
          Baku Trade
        </Typography>

        <nav className={classes.navLinks} aria-label="Primary navigation">
          <Link to="/" className={classes.navLink}>
            Catalog
          </Link>
          <Link to="/orders" className={classes.navLink}>
            Orders
          </Link>
          <button type="button" onClick={onOpenWishlist} className={classes.navLink}>
            Saved
          </button>
          <button type="button" onClick={onOpenCart} className={classes.navLink}>
            Cart
          </button>
        </nav>

        <div className={classes.actionsGroup}>
          {onToggleTheme && (
            <IconButton
              type="button"
              onClick={onToggleTheme}
              className={classes.iconButton}
              aria-pressed={isDark}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? (
                <WbSunnyOutlined className={classes.themeIcon} />
              ) : (
                <NightsStayOutlined className={classes.themeIcon} />
              )}
            </IconButton>
          )}

          <IconButton
            onClick={onOpenWishlist}
            aria-label="Open saved items"
            className={classes.iconButton}
          >
            <Badge overlap="rectangular" badgeContent={wishlistCount} color="primary">
              <FavoriteBorder />
            </Badge>
          </IconButton>

          <IconButton
            onClick={onOpenCart}
            aria-label="Open shopping cart"
            className={classes.iconButton}
          >
            <Badge overlap="rectangular" badgeContent={totalItems || 0} color="secondary">
              <ShoppingCart />
            </Badge>
          </IconButton>
        </div>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
