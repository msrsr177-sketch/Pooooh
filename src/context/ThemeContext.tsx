/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

export type ThemeMode = 'dark-comfort' | 'dark-amoled' | 'classic';
export type ContrastLevel = 'normal' | 'high' | 'soft';

interface ThemeContextType {
  themeMode: ThemeMode;
  isDarkMode: boolean;
  eyeComfortWarmth: boolean;
  contrastLevel: ContrastLevel;
  setThemeMode: (mode: ThemeMode) => void;
  toggleDarkMode: () => void;
  setEyeComfortWarmth: (active: boolean) => void;
  setContrastLevel: (level: ContrastLevel) => void;
  isSettingsModalOpen: boolean;
  openSettingsModal: () => void;
  closeSettingsModal: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = 'newphone_theme_mode';
const WARMTH_STORAGE_KEY = 'newphone_eye_warmth';
const CONTRAST_STORAGE_KEY = 'newphone_contrast_level';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize theme mode: default to dark-comfort (eye-friendly dark mode)
  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark-comfort' || saved === 'dark-amoled' || saved === 'classic') {
        return saved as ThemeMode;
      }
      return 'dark-comfort';
    } catch {
      return 'dark-comfort';
    }
  });

  // Eye comfort warm filter (reduces blue light glare in darkness)
  const [eyeComfortWarmth, setEyeComfortWarmthState] = useState<boolean>(() => {
    try {
      return localStorage.getItem(WARMTH_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // Contrast level (soft, normal, high)
  const [contrastLevel, setContrastLevelState] = useState<ContrastLevel>(() => {
    try {
      const saved = localStorage.getItem(CONTRAST_STORAGE_KEY);
      if (saved === 'high' || saved === 'soft') {
        return saved;
      }
      return 'normal';
    } catch {
      return 'normal';
    }
  });

  // Modal open/close state
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  const isDarkMode = themeMode === 'dark-comfort' || themeMode === 'dark-amoled';

  // Apply theme attributes and classes directly to DOM documentElement & body
  useEffect(() => {
    try {
      const root = document.documentElement;
      const body = document.body;

      // Clean old classes
      root.classList.remove('dark', 'theme-dark-comfort', 'theme-dark-amoled', 'theme-classic', 'warm-comfort');
      body.classList.remove('theme-dark-comfort', 'theme-dark-amoled', 'theme-classic');

      // Set attributes
      root.setAttribute('data-theme', themeMode);
      root.setAttribute('data-contrast', contrastLevel);
      root.setAttribute('data-warmth', eyeComfortWarmth ? 'true' : 'false');

      if (themeMode === 'dark-comfort') {
        root.classList.add('dark', 'theme-dark-comfort');
        body.classList.add('theme-dark-comfort');
      } else if (themeMode === 'dark-amoled') {
        root.classList.add('dark', 'theme-dark-amoled');
        body.classList.add('theme-dark-amoled');
      } else {
        root.classList.add('theme-classic');
        body.classList.add('theme-classic');
      }

      if (eyeComfortWarmth) {
        root.classList.add('warm-comfort');
      }
    } catch (e) {
      console.warn('Could not apply theme to DOM:', e);
    }
  }, [themeMode, eyeComfortWarmth, contrastLevel]);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch (e) {
      console.warn(e);
    }
  }, []);

  const toggleDarkMode = useCallback(() => {
    setThemeModeState((prev) => {
      const next = prev === 'dark-comfort' || prev === 'dark-amoled' ? 'classic' : 'dark-comfort';
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch (e) {
        console.warn(e);
      }
      return next;
    });
  }, []);

  const setEyeComfortWarmth = useCallback((active: boolean) => {
    setEyeComfortWarmthState(active);
    try {
      localStorage.setItem(WARMTH_STORAGE_KEY, active ? 'true' : 'false');
    } catch (e) {
      console.warn(e);
    }
  }, []);

  const setContrastLevel = useCallback((level: ContrastLevel) => {
    setContrastLevelState(level);
    try {
      localStorage.setItem(CONTRAST_STORAGE_KEY, level);
    } catch (e) {
      console.warn(e);
    }
  }, []);

  const openSettingsModal = useCallback(() => setIsSettingsModalOpen(true), []);
  const closeSettingsModal = useCallback(() => setIsSettingsModalOpen(false), []);

  const value = useMemo(
    () => ({
      themeMode,
      isDarkMode,
      eyeComfortWarmth,
      contrastLevel,
      setThemeMode,
      toggleDarkMode,
      setEyeComfortWarmth,
      setContrastLevel,
      isSettingsModalOpen,
      openSettingsModal,
      closeSettingsModal,
    }),
    [
      themeMode,
      isDarkMode,
      eyeComfortWarmth,
      contrastLevel,
      setThemeMode,
      toggleDarkMode,
      setEyeComfortWarmth,
      setContrastLevel,
      isSettingsModalOpen,
      openSettingsModal,
      closeSettingsModal,
    ]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
