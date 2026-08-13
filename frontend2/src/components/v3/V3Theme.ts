export interface V3Theme {
  bg: string;
  card: string;
  cardHover: string;
  sidebar: string;
  header: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentLight: string;
  accentText: string;
  cyan: string;
  cyanLight: string;
  magenta: string;
  magentaLight: string;
  border: string;
  borderLight: string;
  shadow: string;
  inputBg: string;
}

export const lightTheme: V3Theme = {
  bg: '#FDF9EE',
  card: '#FFFFFF',
  cardHover: '#FDF9EE',
  sidebar: '#0D2340',
  header: '#FFFFFF',
  textPrimary: '#0D2340',
  textSecondary: '#64768B',
  textMuted: '#B9C4D0',
  accent: '#DDB03A',
  accentLight: '#FDF9EE',
  accentText: '#D4A017',
  cyan: '#0D2340',
  cyanLight: '#E0F2FE',
  magenta: '#0D2340',
  magentaLight: '#F0F9FF',
  border: '#FAF0D4',
  borderLight: '#FDF9EE',
  shadow: '0 1px 3px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.05)',
  inputBg: '#FDF9EE',
};

export const darkTheme: V3Theme = {
  bg: '#0D2340',
  card: '#0D2340',
  cardHover: '#0D2340',
  sidebar: '#0D2340',
  header: '#0D2340',
  textPrimary: '#F0F9FF',
  textSecondary: '#38BDF8',
  textMuted: '#0369A1',
  accent: '#DDB03A',
  accentLight: 'rgba(245,166,35,0.18)',
  accentText: '#EBCB70',
  cyan: '#0D2340',
  cyanLight: 'rgba(42,85,85,0.3)',
  magenta: '#DDB03A',
  magentaLight: 'rgba(245,166,35,0.15)',
  border: 'rgba(245,166,35,0.18)',
  borderLight: 'rgba(245,166,35,0.09)',
  shadow: '0 1px 3px rgba(0,0,0,0.4)',
  inputBg: 'rgba(255,255,255,0.05)',
};
