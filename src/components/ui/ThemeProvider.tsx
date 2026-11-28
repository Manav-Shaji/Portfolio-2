'use client';

import { createContext, useContext, useMemo, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { Toaster } from 'sonner';
import {
  parseThemePreference,
  resolveTheme,
  THEME_PREFERENCE_STORAGE_KEY,
} from '@/lib/theme';
import type { ResolvedTheme, ThemePreference } from '@/lib/theme';

type ThemeState = {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
};

type ThemeContextValue = ThemeState & {
  setPreference: (preference: ThemePreference) => void;
};

const DEFAULT_THEME_STATE: ThemeState = {
  preference: 'system',
  resolvedTheme: 'dark',
};

const ThemeContext = createContext<ThemeContextValue | null>(null);
const subscribers = new Set<() => void>();
let themeSnapshot = DEFAULT_THEME_STATE;
let systemMediaQuery: MediaQueryList | null = null;

function getSystemPreference(): boolean {
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch (error) {
    console.warn('Unable to read the system color preference; defaulting to dark.', error);
    return true;
  }
}

function readStoredPreference(): ThemePreference {
  try {
    return parseThemePreference(window.localStorage.getItem(THEME_PREFERENCE_STORAGE_KEY));
  } catch (error) {
    console.warn('Unable to read the saved theme preference; using the system setting.', error);
    return 'system';
  }
}

function applyDocumentTheme(preference: ThemePreference, resolvedTheme: ResolvedTheme): void {
  const root = document.documentElement;
  root.dataset.theme = resolvedTheme;
  root.dataset.themePreference = preference;
  root.classList.toggle('dark', resolvedTheme === 'dark');

  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const background = window.getComputedStyle(root).getPropertyValue('--bg').trim();
  if (themeColor && background) themeColor.content = background;
}

function notifySubscribers(): void {
  subscribers.forEach((subscriber) => subscriber());
}

function updateTheme(preference: ThemePreference, systemPrefersDark = getSystemPreference()): void {
  const resolvedTheme = resolveTheme(preference, systemPrefersDark);
  applyDocumentTheme(preference, resolvedTheme);

  if (
    themeSnapshot.preference !== preference ||
    themeSnapshot.resolvedTheme !== resolvedTheme
  ) {
    themeSnapshot = { preference, resolvedTheme };
    notifySubscribers();
  }

  syncSystemSubscription();
}

function handleSystemPreferenceChange(): void {
  if (systemMediaQuery) updateTheme('system', systemMediaQuery.matches);
}

function handleStorageChange(event: StorageEvent): void {
  if (event.key !== THEME_PREFERENCE_STORAGE_KEY && event.key !== null) return;
  updateTheme(parseThemePreference(event.newValue));
}

function syncSystemSubscription(): void {
  if (subscribers.size > 0 && themeSnapshot.preference === 'system') {
    if (systemMediaQuery) return;

    try {
      systemMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      systemMediaQuery.addEventListener('change', handleSystemPreferenceChange);
    } catch (error) {
      systemMediaQuery = null;
      console.warn('Unable to subscribe to system color preference changes.', error);
    }
    return;
  }

  if (systemMediaQuery) {
    systemMediaQuery.removeEventListener('change', handleSystemPreferenceChange);
    systemMediaQuery = null;
  }
}

function subscribeToTheme(subscriber: () => void): () => void {
  subscribers.add(subscriber);

  if (subscribers.size === 1) {
    updateTheme(readStoredPreference());
    window.addEventListener('storage', handleStorageChange);
  }

  return () => {
    subscribers.delete(subscriber);
    if (subscribers.size > 0) return;

    window.removeEventListener('storage', handleStorageChange);
    syncSystemSubscription();
    themeSnapshot = DEFAULT_THEME_STATE;
  };
}

function getThemeSnapshot(): ThemeState {
  return themeSnapshot;
}

function getServerThemeSnapshot(): ThemeState {
  return DEFAULT_THEME_STATE;
}

function setThemePreference(preference: ThemePreference): void {
  try {
    window.localStorage.setItem(THEME_PREFERENCE_STORAGE_KEY, preference);
  } catch (error) {
    console.warn('Unable to save the theme preference.', error);
  }

  updateTheme(preference);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );
  const contextValue = useMemo(
    () => ({ ...theme, setPreference: setThemePreference }),
    [theme],
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
      <Toaster theme={theme.resolvedTheme} richColors position="top-right" />
    </ThemeContext.Provider>
  );
}

export function useThemePreference(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useThemePreference must be used within ThemeProvider.');
  return context;
}
