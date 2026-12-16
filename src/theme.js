import { createTheme } from '@material-ui/core/styles';

const THEME_STORAGE_KEY = 'baku_trade_theme_v1';

export const loadThemeMode = () => {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
    if (
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
  } catch {
    // Ignore storage errors
  }
  return 'light';
};

export const saveThemeMode = (mode) => {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage errors
  }
};

export const createAppTheme = (mode = 'light') => {
  const isDark = mode === 'dark';

  const colors = isDark
    ? {
        canvas: '#090D16',
        surface: '#111827',
        subtle: '#1E293B',
        media: '#1A2232',
        ink: '#F8FAFC',
        inkSecondary: '#CBD5E1',
        inkMuted: '#94A3B8',
        hairline: 'rgba(248, 250, 252, 0.10)',
        borderStrong: 'rgba(248, 250, 252, 0.20)',
        borderHover: 'rgba(248, 250, 252, 0.36)',
        btnBg: '#F8FAFC',
        btnHover: '#E2E8F0',
        btnText: '#0F172A',
        btnDisabledBg: '#1E293B',
        btnDisabledText: '#64748B',
        success: '#34D399',
        successBg: '#065F46',
        danger: '#F87171',
        dangerHoverBg: 'rgba(248, 113, 113, 0.12)',
        overlayBtnBg: 'rgba(17, 24, 39, 0.88)',
        cardShadowHover: '0 12px 30px rgba(0, 0, 0, 0.45)',
        drawerShadow: '-12px 0 40px rgba(0, 0, 0, 0.55)',
      }
    : {
        canvas: '#FAFAF9',
        surface: '#FFFFFF',
        subtle: '#F1F5F9',
        media: '#F5F5F4',
        ink: '#0F172A',
        inkSecondary: '#475569',
        inkMuted: '#64748B',
        hairline: 'rgba(15, 23, 42, 0.08)',
        borderStrong: 'rgba(15, 23, 42, 0.16)',
        borderHover: 'rgba(15, 23, 42, 0.34)',
        btnBg: '#0F172A',
        btnHover: '#1E293B',
        btnText: '#FFFFFF',
        btnDisabledBg: '#E2E8F0',
        btnDisabledText: '#64748B',
        success: '#047857',
        successBg: '#047857',
        danger: '#B91C1C',
        dangerHoverBg: 'rgba(185, 28, 28, 0.06)',
        overlayBtnBg: 'rgba(255, 255, 255, 0.92)',
        cardShadowHover: '0 10px 28px rgba(15, 23, 42, 0.07)',
        drawerShadow: '-12px 0 40px rgba(15, 23, 42, 0.12)',
      };

  const transition =
    'background-color 220ms cubic-bezier(0.16, 1, 0.3, 1), color 220ms cubic-bezier(0.16, 1, 0.3, 1), border-color 220ms cubic-bezier(0.16, 1, 0.3, 1)';

  return createTheme({
    palette: {
      type: mode,
      primary: {
        main: isDark ? '#F8FAFC' : '#0F172A',
        contrastText: isDark ? '#0F172A' : '#FFFFFF',
      },
      secondary: {
        main: isDark ? '#2DD4BF' : '#0F766E',
      },
      background: {
        default: colors.canvas,
        paper: colors.surface,
      },
      text: {
        primary: colors.ink,
        secondary: colors.inkSecondary,
      },
      divider: colors.hairline,
    },
    typography: {
      fontFamily: '"Plus Jakarta Sans", "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
    },
    custom: {
      colors,
      transition,
    },
    overrides: {
      MuiCssBaseline: {
        '@global': {
          body: {
            backgroundColor: colors.canvas,
            color: colors.ink,
            transition,
          },
          '@media (prefers-reduced-motion: reduce)': {
            '*, *::before, *::after': {
              transitionDuration: '0.01ms !important',
              animationDuration: '0.01ms !important',
            },
          },
        },
      },
      MuiPaper: {
        root: {
          transition,
        },
      },
    },
  });
};
