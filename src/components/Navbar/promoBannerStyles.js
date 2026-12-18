import { makeStyles } from '@material-ui/core/styles';

export default makeStyles((theme) => {
  const isDark = theme.palette.type === 'dark';

  return {
    banner: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      height: 38,
      zIndex: theme.zIndex.appBar + 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.spacing(0, 6, 0, 2),
      backgroundColor: isDark ? '#134E4A' : '#0F172A',
      color: '#F8FAFC',
      borderBottom: isDark
        ? '1px solid rgba(45, 212, 191, 0.22)'
        : '1px solid rgba(255, 255, 255, 0.08)',
      transition: theme.custom.transition,
      overflow: 'hidden',
      [theme.breakpoints.down('xs')]: {
        justifyContent: 'flex-start',
        padding: theme.spacing(0, 5, 0, 1.5),
      },
    },
    inner: {
      width: '100%',
      maxWidth: 1248,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      fontSize: 12.5,
      lineHeight: 1,
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      [theme.breakpoints.down('xs')]: {
        justifyContent: 'flex-start',
        gap: 8,
        fontSize: 12,
      },
    },
    message: {
      fontWeight: 500,
      letterSpacing: '0.01em',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
    messageLong: {
      [theme.breakpoints.down('xs')]: {
        display: 'none',
      },
    },
    messageShort: {
      display: 'none',
      [theme.breakpoints.down('xs')]: {
        display: 'inline',
      },
    },
    separator: {
      opacity: 0.4,
      flexShrink: 0,
    },
    codeBtn: {
      appearance: 'none',
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      background: 'none',
      border: 'none',
      padding: '3px 4px',
      margin: 0,
      borderRadius: 4,
      color: isDark ? '#5EEAD4' : '#99F6E4',
      fontSize: 12.5,
      fontWeight: 700,
      fontFamily: 'inherit',
      letterSpacing: '0.04em',
      cursor: 'pointer',
      whiteSpace: 'nowrap',
      flexShrink: 0,
      transition: 'opacity 150ms cubic-bezier(0.16, 1, 0.3, 1)',
      '&:hover': {
        opacity: 0.82,
        textDecoration: 'underline',
        textUnderlineOffset: '3px',
      },
      '&:focus-visible': {
        outline: '2px solid #F8FAFC',
        outlineOffset: 2,
      },
      [theme.breakpoints.down('xs')]: {
        fontSize: 12,
      },
    },
    timer: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      fontVariantNumeric: 'tabular-nums',
      fontWeight: 600,
      color: '#F8FAFC',
      flexShrink: 0,
    },
    timerLabel: {
      fontWeight: 400,
      opacity: 0.78,
      marginRight: 2,
      [theme.breakpoints.down('xs')]: {
        display: 'none',
      },
    },
    dismissBtn: {
      position: 'absolute',
      right: 10,
      top: '50%',
      transform: 'translateY(-50%)',
      color: 'rgba(248, 250, 252, 0.78)',
      padding: 6,
      '&:hover': {
        color: '#FFFFFF',
        backgroundColor: 'rgba(255, 255, 255, 0.12)',
      },
      '&:focus-visible': {
        outline: '2px solid #F8FAFC',
        outlineOffset: 1,
      },
    },
  };
});
