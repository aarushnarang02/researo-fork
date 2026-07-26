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
  bg: '#FAFAF8',
  card: '#FFFFFF',
  cardHover: '#FFF8F2',
  sidebar: '#1C3D3D',
  header: '#FFFFFF',
  textPrimary: '#1A2B2B',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  accent: '#F5A623',
  accentLight: '#FFF3E0',
  accentText: '#D4871A',
  cyan: '#1C3D3D',
  cyanLight: '#E0F0F0',
  magenta: '#2A5555',
  magentaLight: '#F0FAFA',
  border: '#EDE8E0',
  borderLight: '#F5F2EE',
  shadow: '0 1px 3px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.05)',
  inputBg: '#FFF8F2',
};

export const darkTheme: V3Theme = {
  bg: '#0D2020',
  card: '#163535',
  cardHover: '#1C3D3D',
  sidebar: '#0A1A1A',
  header: '#0D2020',
  textPrimary: '#F0F8F8',
  textSecondary: '#7A9A9A',
  textMuted: '#4A6A6A',
  accent: '#F5A623',
  accentLight: 'rgba(245,166,35,0.18)',
  accentText: '#FFB84D',
  cyan: '#2A5555',
  cyanLight: 'rgba(42,85,85,0.3)',
  magenta: '#F5A623',
  magentaLight: 'rgba(245,166,35,0.15)',
  border: 'rgba(245,166,35,0.18)',
  borderLight: 'rgba(245,166,35,0.09)',
  shadow: '0 1px 3px rgba(0,0,0,0.4)',
  inputBg: 'rgba(255,255,255,0.05)',
};
