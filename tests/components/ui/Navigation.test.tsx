import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { Navigation } from '@/components/ui/Navigation';
import { ThemeProvider } from '@/components/ui/ThemeProvider';

const originalScrollIntoView = Element.prototype.scrollIntoView;

beforeEach(() => {
  window.history.replaceState(null, '', '/');
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Object.defineProperty(Element.prototype, 'scrollIntoView', {
    configurable: true,
    value: vi.fn(),
  });
});

afterEach(() => {
  if (originalScrollIntoView) {
    Object.defineProperty(Element.prototype, 'scrollIntoView', {
      configurable: true,
      value: originalScrollIntoView,
    });
  } else {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
  }
  vi.unstubAllGlobals();
});

function renderNavigation() {
  render(
    <ThemeProvider>
      <>
        <Navigation />
        <section id="about">About section</section>
      </>
    </ThemeProvider>,
  );
}

describe('Navigation', () => {
  it('does not render a Quick nav button', () => {
    renderNavigation();

    expect(screen.queryByRole('button', { name: /Quick nav/ })).not.toBeInTheDocument();
  });

  it('uses the visible brand text as the home link name', () => {
    renderNavigation();

    expect(screen.getByRole('link', { name: 'Manav Shaji' })).toBeInTheDocument();
  });

  it('renders the configured resume download link', () => {
    renderNavigation();

    const resumeLink = screen.getByRole('link', { name: 'Resume' });
    expect(resumeLink).toHaveAttribute('href', '/Resume.pdf');
    expect(resumeLink).toHaveAttribute('download');
  });

  it('offers the theme toggle in the desktop header and mobile menu', () => {
    renderNavigation();

    expect(screen.getByRole('button', { name: 'Toggle dark mode' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Toggle mobile navigation' }));
    const mobileNavigation = screen.getByRole('navigation', { name: 'Mobile navigation' });
    expect(
      within(mobileNavigation).getByRole('button', { name: 'Toggle dark mode' }),
    ).toBeInTheDocument();
  });

  it('scrolls to and focuses a section from a navigation link', async () => {
    const scrollIntoView = Element.prototype.scrollIntoView;
    renderNavigation();

    fireEvent.click(screen.getByRole('link', { name: 'About' }));

    const section = document.getElementById('about');
    expect(section).toHaveAttribute('tabindex', '-1');
    expect(window.location.hash).toBe('#about');
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
    await waitFor(() => expect(section).toHaveFocus());
  });

  it('marks the visible section as current in navigation', () => {
    class ActiveSectionObserver implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = '';
      readonly thresholds = [0];

      constructor(private readonly callback: IntersectionObserverCallback) {}

      observe(target: Element) {
        if (target.id === 'about') {
          this.callback(
            [{ target, isIntersecting: true, intersectionRatio: 1 } as IntersectionObserverEntry],
            this,
          );
        }
      }

      disconnect() {}
      unobserve() {}
      takeRecords() {
        return [];
      }
    }

    vi.stubGlobal('IntersectionObserver', ActiveSectionObserver);
    renderNavigation();

    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute(
      'aria-current',
      'location',
    );
  });

  it('opens the mobile navigation and returns focus to its trigger after Escape', async () => {
    renderNavigation();
    const menuButton = screen.getByRole('button', { name: 'Toggle mobile navigation' });

    menuButton.focus();
    fireEvent.click(menuButton);
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('dialog', { name: 'Site navigation' })).toBeInTheDocument();

    fireEvent.keyDown(screen.getByRole('dialog', { name: 'Site navigation' }), {
      key: 'Escape',
    });

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Site navigation' })).not.toBeInTheDocument();
      expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    });
    expect(menuButton).toHaveFocus();
  });

  it('closes the mobile navigation after selecting a section', async () => {
    renderNavigation();
    const menuButton = screen.getByRole('button', { name: 'Toggle mobile navigation' });

    fireEvent.click(menuButton);
    const mobileNavigation = screen.getByRole('navigation', { name: 'Mobile navigation' });
    fireEvent.click(within(mobileNavigation).getByRole('link', { name: 'About' }));

    expect(window.location.hash).toBe('#about');
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Site navigation' })).not.toBeInTheDocument();
      expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    });
  });
});
