'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import { useThemePreference } from './ThemeProvider';

export function ThemePreferenceControl() {
  const { preference, resolvedTheme, setPreference } = useThemePreference();
  const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
  const Icon =
    preference === 'system' ? Monitor : resolvedTheme === 'dark' ? Moon : Sun;
  const title =
    preference === 'system'
      ? `System preference; click to use ${nextTheme} theme`
      : `Click to switch to ${nextTheme} theme`;

  return (
    <button
      type="button"
      aria-label="Toggle dark mode"
      aria-pressed={resolvedTheme === 'dark'}
      title={title}
      onClick={() => setPreference(nextTheme)}
      className="inline-flex h-11 min-h-11 w-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--border-control)] bg-[var(--surface)] text-[var(--text-muted)] transition-colors hover:border-[var(--text-muted)] hover:bg-[var(--surface-raised)] hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-foreground)]"
    >
      <Icon aria-hidden="true" className="h-4 w-4" />
    </button>
  );
}
