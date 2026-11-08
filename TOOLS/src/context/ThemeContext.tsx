import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeColors {
  bg: string;
  card: string;
  cardBorder: string;
  textMain: string;
  textSub: string;
  accent: string;
  tabBarBg: string;
  tabBarBorder: string;
  isDark: boolean;
}

export const lightColors: ThemeColors = {
  bg: '#f8f9fb',
  card: '#ffffff',
  cardBorder: '#eef2f6',
  textMain: '#091031',
  textSub: '#7a829e',
  accent: '#2f80ed',
  tabBarBg: '#f8f9fb',
  tabBarBorder: '#eef2f6',
  isDark: false,
};

export const darkColors: ThemeColors = {
  bg: '#0a0f1d',
  card: '#131b2e',
  cardBorder: '#1e293b',
  textMain: '#f8fafc',
  textSub: '#94a3b8',
  accent: '#38bdf8',
  tabBarBg: '#0f172a',
  tabBarBorder: '#1e293b',
  isDark: true,
};

interface ThemeContextType {
  themeMode: ThemeMode;
  colors: ThemeColors;
  isDark: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  themeMode: 'system',
  colors: lightColors,
  isDark: false,
  setThemeMode: () => {},
  toggleTheme: () => {},
});

const THEME_STORAGE_KEY = '@app_theme_mode';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('system');

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY).then(saved => {
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        setThemeModeState(saved);
      }
    });
  }, []);

  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode);
    AsyncStorage.setItem(THEME_STORAGE_KEY, mode).catch(() => {});
  };

  const isDark =
    themeMode === 'system' ? systemScheme === 'dark' : themeMode === 'dark';

  const colors = isDark ? darkColors : lightColors;

  const toggleTheme = () => {
    setThemeMode(isDark ? 'light' : 'dark');
  };

  return (
    <ThemeContext.Provider value={{ themeMode, colors, isDark, setThemeMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  return useContext(ThemeContext);
}
