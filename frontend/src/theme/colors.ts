// Sistema de cores profissional para tema claro e escuro

export const lightColors = {
  primary: '#6366F1', // Indigo moderno
  primaryDark: '#4F46E5',
  primaryLight: '#818CF8',
  secondary: '#10B981', // Verde
  secondaryDark: '#059669',
  secondaryLight: '#34D399',
  accent: '#F59E0B', // Amarelo/Laranja
  error: '#EF4444', // Vermelho
  warning: '#F59E0B',
  success: '#10B981',
  info: '#3B82F6', // Azul
  
  // Backgrounds
  background: '#FFFFFF',
  surface: '#F9FAFB',
  surfaceVariant: '#F3F4F6',
  
  // Text
  text: '#111827',
  textSecondary: '#6B7280',
  textDisabled: '#9CA3AF',
  
  // Borders
  border: '#E5E7EB',
  divider: '#E5E7EB',
  
  // Status colors
  open: '#3B82F6',
  inProgress: '#F59E0B',
  waiting: '#F59E0B',
  resolved: '#8B5CF6',
  closed: '#10B981',
  cancelled: '#EF4444',
  
  // Priority colors
  low: '#6B7280',
  medium: '#F59E0B',
  high: '#EF4444',
  urgent: '#DC2626',
};

export const darkColors = {
  primary: '#818CF8', // Indigo claro
  primaryDark: '#6366F1',
  primaryLight: '#A5B4FC',
  secondary: '#34D399', // Verde claro
  secondaryDark: '#10B981',
  secondaryLight: '#6EE7B7',
  accent: '#FBBF24', // Amarelo claro
  error: '#F87171', // Vermelho claro
  warning: '#FBBF24',
  success: '#34D399',
  info: '#60A5FA', // Azul claro
  
  // Backgrounds
  background: '#111827',
  surface: '#1F2937',
  surfaceVariant: '#374151',
  
  // Text
  text: '#F9FAFB',
  textSecondary: '#D1D5DB',
  textDisabled: '#9CA3AF',
  
  // Borders
  border: '#374151',
  divider: '#4B5563',
  
  // Status colors
  open: '#60A5FA',
  inProgress: '#FBBF24',
  waiting: '#FBBF24',
  resolved: '#A78BFA',
  closed: '#34D399',
  cancelled: '#F87171',
  
  // Priority colors
  low: '#9CA3AF',
  medium: '#FBBF24',
  high: '#F87171',
  urgent: '#EF4444',
};

export type ColorScheme = typeof lightColors;

