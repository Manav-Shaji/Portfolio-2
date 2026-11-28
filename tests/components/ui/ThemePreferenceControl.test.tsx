import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemePreferenceControl } from '@/components/ui/ThemePreferenceControl';
import { ThemeProvider } from '@/components/ui/ThemeProvider';

const originalMatchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');
let systemPrefersDark = false;
let mediaQuery: MediaQueryList;

beforeEach(() => {
  localStorage.clear();
  systemPrefersDark = false;
  const query = new EventTarget() as MediaQueryList;
  Object.defineProperties(query, {
    media: { value: '(prefers-color-scheme: dark)' },
    matches: { get: () => systemPrefersDark },
  });
  mediaQuery = query;
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn(() => mediaQuery),
  });
});

afterEach(() => {
  if (originalMatchMedia) {
    Object.defineProperty(window, 'matchMedia', originalMatchMedia);
  } else {
    Reflect.deleteProperty(window, 'matchMedia');
  }
  document.documentElement.classList.remove('dark');
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('data-theme-preference');
  vi.restoreAllMocks();
});

describe('ThemePreferenceControl', () => {
  it('renders an accessible toggle that follows the system by default', () => {
    render(
      <ThemeProvider>
        <ThemePreferenceControl />
      </ThemeProvider>,
    );

    const toggle = screen.getByRole('button', { name: 'Toggle dark mode' });

    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(toggle).toHaveAttribute('title', 'System preference; click to use dark theme');
    expect(toggle).toHaveClass('min-h-11', 'min-w-11');
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  });

  it('toggles the resolved theme and persists explicit choices', () => {
    render(
      <ThemeProvider>
        <ThemePreferenceControl />
      </ThemeProvider>,
    );

    const toggle = screen.getByRole('button', { name: 'Toggle dark mode' });
    fireEvent.click(toggle);

    expect(localStorage.getItem('portfolio-theme-preference')).toBe('dark');
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(document.documentElement).toHaveClass('dark');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(toggle);

    expect(localStorage.getItem('portfolio-theme-preference')).toBe('light');
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(document.documentElement).not.toHaveClass('dark');
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
  });

  it('follows the system color preference while System is selected', () => {
    render(
      <ThemeProvider>
        <ThemePreferenceControl />
      </ThemeProvider>,
    );

    expect(document.documentElement).toHaveAttribute('data-theme', 'light');

    const toggle = screen.getByRole('button', { name: 'Toggle dark mode' });
    systemPrefersDark = true;
    act(() => mediaQuery.dispatchEvent(new Event('change')));

    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(document.documentElement).toHaveAttribute('data-theme-preference', 'system');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
  });

  it('reflects an explicit saved preference when it differs from the system setting', () => {
    localStorage.setItem('portfolio-theme-preference', 'dark');

    render(
      <ThemeProvider>
        <ThemePreferenceControl />
      </ThemeProvider>,
    );

    expect(screen.getByRole('button', { name: 'Toggle dark mode' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });

  it('keeps Light active when the system prefers dark', () => {
    localStorage.setItem('portfolio-theme-preference', 'light');
    systemPrefersDark = true;

    render(
      <ThemeProvider>
        <ThemePreferenceControl />
      </ThemeProvider>,
    );

    expect(screen.getByRole('button', { name: 'Toggle dark mode' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(document.documentElement).not.toHaveClass('dark');
  });

  it('treats an invalid saved value as System', () => {
    localStorage.setItem('portfolio-theme-preference', 'sepia');
    systemPrefersDark = true;

    render(
      <ThemeProvider>
        <ThemePreferenceControl />
      </ThemeProvider>,
    );

    expect(screen.getByRole('button', { name: 'Toggle dark mode' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(
      screen.getByRole('button', { name: 'Toggle dark mode' }),
    ).toHaveAttribute('title', 'System preference; click to use light theme');
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });
});
