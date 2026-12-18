import { makeStyles } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
  appBar: {
    boxShadow: 'none',
    backgroundColor: theme.custom.colors.surface,
    borderBottom: `1px solid ${theme.custom.colors.hairline}`,
    transition: `${theme.custom.transition}, top 180ms cubic-bezier(0.16, 1, 0.3, 1)`,
  },
  toolbar: {
    width: '100%',
    maxWidth: 1248,
    margin: '0 auto',
    minHeight: 64,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 24,
  },
  title: {
    alignItems: 'center',
    display: 'flex',
    textDecoration: 'none',
    fontWeight: 700,
    fontSize: 18,
    letterSpacing: '-0.02em',
    color: theme.custom.colors.ink,
    whiteSpace: 'nowrap',
    flexShrink: 0,
    transition: theme.custom.transition,
  },
  image: {
    marginRight: 10,
    height: 24,
    width: 'auto',
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: 24,
  },
  navLink: {
    color: theme.custom.colors.inkSecondary,
    textDecoration: 'none',
    fontSize: 14,
    fontWeight: 500,
    whiteSpace: 'nowrap',
    flexShrink: 0,
    background: 'none',
    border: 'none',
    padding: 0,
    cursor: 'pointer',
    fontFamily: 'inherit',
    transition: theme.custom.transition,
    '&:hover': {
      color: theme.custom.colors.ink,
      textDecoration: 'underline',
      textUnderlineOffset: '4px',
    },
    '&:focus-visible': {
      outline: `2px solid ${theme.custom.colors.ink}`,
      outlineOffset: 4,
      borderRadius: 4,
    },
  },
  actionsGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    flexShrink: 0,
  },
  iconButton: {
    color: theme.custom.colors.ink,
    transition: theme.custom.transition,
    '&:hover': {
      backgroundColor: theme.custom.colors.subtle,
    },
  },
  themeIcon: {
    transition: 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1)',
  },
}));