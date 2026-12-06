// constants/colors.ts
export const colors = {
  primary: '#2563EB',
  primaryContainer: '#EFF6FF',
  primaryDark: '#1E3A8A',

  surface: '#FFFFFF',
  surfaceSubtle: '#F1F5F9',
  background: '#F8FAFC',

  outline: '#E2E8F0',
  outlineStrong: '#CBD5E1',

  success: '#16A34A',
  successContainer: '#DCFCE7',
  

  warningText: '#F59E0B',
  warningContainer: '#FEF3C7',

  error: '#DC2626',
  errorContainer: '#FEE2E2',
   
  text: '#0F172A',
  secondary: '#64748B',

 
} as const;

export type ColorName = keyof typeof colors;
