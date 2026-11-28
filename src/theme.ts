import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#2563eb', // Crisp modern tech blue
      light: '#eff6ff',
      dark: '#1d4ed8',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#475569',
      light: '#f1f5f9',
      dark: '#1e293b',
      contrastText: '#ffffff',
    },
    success: {
      main: '#059669', // Emerald
      light: '#ecfdf5',
      dark: '#047857',
      contrastText: '#ffffff',
    },
    error: {
      main: '#dc2626', // Red
      light: '#fef2f2',
      dark: '#b91c1c',
      contrastText: '#ffffff',
    },
    warning: {
      main: '#d97706', // Amber
      light: '#fffbeb',
      dark: '#b45309',
    },
    info: {
      main: '#0284c7', // Sky
      light: '#f0f9ff',
      dark: '#0369a1',
    },
    background: {
      default: '#fafafa',
      paper: '#ffffff',
    },
    text: {
      primary: '#09090b',
      secondary: '#71717a',
    },
    divider: '#e4e4e7',
  },
  typography: {
    fontFamily: [
      'Inter',
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      'sans-serif',
    ].join(','),
    h1: {
      fontSize: '1.65rem',
      fontWeight: 700,
      letterSpacing: '-0.025em',
      color: '#09090b',
    },
    h2: {
      fontSize: '1.25rem',
      fontWeight: 700,
      letterSpacing: '-0.02em',
      color: '#09090b',
    },
    h3: {
      fontSize: '1rem',
      fontWeight: 600,
      color: '#09090b',
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
      fontSize: '0.875rem',
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '7px 16px',
          boxShadow: 'none',
          transition: 'all 0.15s ease-in-out',
          '&:hover': {
            boxShadow: 'none',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.04), 0 1px 2px -1px rgba(0, 0, 0, 0.02)',
          border: '1px solid #e4e4e7',
          backgroundColor: '#ffffff',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          fontWeight: 600,
          fontSize: '0.75rem',
        },
      },
    },
  },
});
