export const Colors = {
  primary: '#C45C7A',
  primaryLight: '#F2A7BC',
  primaryDark: '#8B2F4E',
  secondary: '#7B6FA0',
  accent: '#E8B4A0',
  background: '#FDF8F5',
  surface: '#FFFFFF',
  surfaceAlt: '#F7EEF0',
  textPrimary: '#2C1A24',
  textSecondary: '#7A5C6A',
  textHint: '#B09AA4',
  success: '#5CA87B',
  warning: '#D4874A',
  danger: '#C04040',
  lowRisk: '#5CA87B',
  mediumRisk: '#D4874A',
  highRisk: '#C04040',
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
} as const;

export type ColorKey = keyof typeof Colors;
