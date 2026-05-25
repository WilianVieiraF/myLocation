import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_KEY = '@myLocation:darkMode';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Carrega o tema salvo ao iniciar o app
  useEffect(() => {
    loadTheme();
  }, []);

  async function loadTheme() {
    try {
      const saved = await AsyncStorage.getItem(THEME_KEY);
      if (saved !== null) {
        setIsDarkMode(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Erro ao carregar tema:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function toggleTheme() {
    try {
      const newValue = !isDarkMode;
      setIsDarkMode(newValue);
      await AsyncStorage.setItem(THEME_KEY, JSON.stringify(newValue));
    } catch (error) {
      console.error('Erro ao salvar tema:', error);
    }
  }

  const theme = {
    isDarkMode,
    toggleTheme,
    isLoading,
    colors: isDarkMode
      ? {
          background: '#0f172a',
          card: '#1e293b',
          cardBorder: '#334155',
          text: '#f1f5f9',
          textSecondary: '#94a3b8',
          primary: '#38bdf8',
          primaryDark: '#0ea5e9',
          danger: '#f87171',
          success: '#4ade80',
          headerBg: '#1e293b',
          statusBar: 'light',
        }
      : {
          background: '#f0f9ff',
          card: '#ffffff',
          cardBorder: '#e0f2fe',
          text: '#0f172a',
          textSecondary: '#64748b',
          primary: '#0284c7',
          primaryDark: '#0369a1',
          danger: '#ef4444',
          success: '#22c55e',
          headerBg: '#0284c7',
          statusBar: 'light',
        },
  };

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme deve ser usado dentro de ThemeProvider');
  return context;
}
