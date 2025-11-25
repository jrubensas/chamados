import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightTheme, darkTheme, AppTheme } from '../theme';

interface ThemeContextType {
  isDark: boolean;
  theme: AppTheme;
  toggleTheme: () => void;
  setTheme: (dark: boolean) => Promise<void>;
  setIsDark: (isDark: boolean) => void;
  colors: typeof lightTheme.custom;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = '@app_theme_preference';

interface ThemeProviderProps {
  children: React.ReactNode;
  initialTheme?: 'light' | 'dark';
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children, initialTheme }) => {
  const systemColorScheme = useColorScheme();
  const [isDark, setIsDark] = useState<boolean>(() => {
    // Se tema inicial foi fornecido via props, usar ele
    if (initialTheme !== undefined) {
      return initialTheme === 'dark';
    }
    // Caso contrário, inicializar com preferência salva ou sistema
    return systemColorScheme === 'dark';
  });

  // Carregar preferência salva (apenas se não houver tema inicial)
  useEffect(() => {
    if (initialTheme === undefined) {
      loadThemePreference();
    } else {
      // Se tema inicial foi fornecido, aplicar diretamente
      setIsDark(initialTheme === 'dark');
    }
  }, [initialTheme]);

  const loadThemePreference = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme !== null) {
        setIsDark(savedTheme === 'dark');
      }
    } catch (error) {
      console.error('Error loading theme preference:', error);
    }
  };

  const setTheme = async (dark: boolean) => {
    setIsDark(dark);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, dark ? 'dark' : 'light');
    } catch (error) {
      console.error('Error saving theme preference:', error);
    }
  };

  const toggleTheme = async () => {
    const newTheme = !isDark;
    await setTheme(newTheme);
  };

  const theme = isDark ? darkTheme : lightTheme;
  const colors = theme.custom;

  return (
    <ThemeContext.Provider value={{ isDark, theme, toggleTheme, setTheme, setIsDark, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

