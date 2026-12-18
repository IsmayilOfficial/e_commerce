import { makeStyles } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: 600,
    color: theme.custom.colors.inkSecondary,
  },
  formRow: {
    display: 'flex',
    alignItems: 'stretch',
    gap: 8,
  },
  input: {
    flex: 1,
    minWidth: 0,
    backgroundColor: theme.custom.colors.surface,
    borderRadius: 8,
    '& .MuiOutlinedInput-root': {
      borderRadius: 8,
      height: 38,
      fontSize: 13.5,
      color: theme.custom.colors.ink,
      textTransform: 'uppercase',
      '& input::placeholder': {
        textTransform: 'none',
      },
      '& fieldset': {
        borderColor: theme.custom.colors.borderStrong,
      },
      '&:hover fieldset': {
        borderColor: theme.custom.colors.borderHover,
      },
      '&.Mui-focused fieldset': {
        borderColor: theme.custom.colors.ink,
        borderWidth: 1,
      },
    },
  },
  applyBtn: {
    minWidth: 72,
    height: 38,
    borderRadius: 8,
    padding: '0 14px',
    textTransform: 'none',
    fontSize: 13,
    fontWeight: 600,
    borderColor: theme.custom.colors.borderStrong,
    color: theme.custom.colors.ink,
    backgroundColor: theme.custom.colors.surface,
    whiteSpace: 'nowrap',
    flexShrink: 0,
    '&:hover': {
      borderColor: theme.custom.colors.ink,
      backgroundColor: theme.custom.colors.subtle,
    },
  },
  appliedRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: '8px 12px',
    borderRadius: 8,
    backgroundColor: theme.custom.colors.subtle,
    border: `1px solid ${theme.custom.colors.hairline}`,
  },
  appliedInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 13,
    color: theme.custom.colors.ink,
    minWidth: 0,
  },
  appliedCode: {
    fontWeight: 700,
    letterSpacing: '0.03em',
  },
  appliedDesc: {
    color: theme.custom.colors.success,
    fontWeight: 600,
    whiteSpace: 'nowrap',
  },
  removeBtn: {
    textTransform: 'none',
    fontSize: 12.5,
    fontWeight: 500,
    color: theme.custom.colors.inkMuted,
    padding: '2px 8px',
    minWidth: 'auto',
    '&:hover': {
      color: theme.custom.colors.danger,
      backgroundColor: theme.custom.colors.dangerHoverBg,
    },
  },
  errorText: {
    fontSize: 12.5,
    color: theme.custom.colors.danger,
  },
  hintText: {
    fontSize: 12,
    color: theme.custom.colors.inkMuted,
  },
}));
