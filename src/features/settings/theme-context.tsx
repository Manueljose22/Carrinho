import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'nativewind';

export type ThemePreference = 'system' | 'light' | 'dark';

type ThemeContextValue = {
  preference: ThemePreference;
  setPreference: (value: ThemePreference) => Promise<void>;
  isReady: boolean;
};

const STORAGE_KEY = '@carrinho/theme-preference';
const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { setColorScheme } = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('system');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        const value: ThemePreference =
          stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
        if (!mounted) return;
        setPreferenceState(value);
        setColorScheme(value);
      })
      .catch(() => {
        if (mounted) setColorScheme('system');
      })
      .finally(() => {
        if (mounted) setIsReady(true);
      });
    return () => {
      mounted = false;
    };
  }, [setColorScheme]);

  const setPreference = useCallback(async (value: ThemePreference) => {
    setPreferenceState(value);
    setColorScheme(value);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, value);
    } catch {
      // A preferência continua activa durante a sessão mesmo se o armazenamento falhar.
    }
  }, [setColorScheme]);

  const contextValue = useMemo(
    () => ({ preference, setPreference, isReady }),
    [preference, setPreference, isReady],
  );

  return <ThemeContext.Provider value={contextValue}>{children}</ThemeContext.Provider>;
}

export function useThemePreference() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useThemePreference deve ser usado dentro de ThemeProvider.');
  return context;
}
