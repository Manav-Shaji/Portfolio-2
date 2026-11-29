import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { Navigation } from '@/components/ui/Navigation';
import { ThemeProvider } from '@/components/ui/ThemeProvider';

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
});

afterEach(() => {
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

    expect(screen.getByRole('button', { name: 'Change theme' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Toggle navigation menu' }));
    const mobileNavigation = screen.getByRole('navigation', { name: 'Mobile navigation' });
    expect(
      within(mobileNavigation).getByRole('button', { name: 'Change theme' }),
    ).toBeInTheDocument();
  });

  it('uses a native section anchor and focuses its target', async () => {
    renderNavigation();

    const aboutLink = screen.getByRole('link', { name: 'About' });
    expect(aboutLink).toHaveAttribute('href', '#about');
    fireEvent.click(aboutLink);

    const section = document.getElementById('about');
    expect(section).toHaveAttribute('tabindex', '-1');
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
    const menuButton = screen.getByRole('button', { name: 'Toggle navigation menu' });

    menuButton.focus();
    fireEvent.click(menuButton);
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('dialog', { name: 'Navigation' })).toBeInTheDocument();

    fireEvent.keyDown(screen.getByRole('dialog', { name: 'Navigation' }), {
      key: 'Escape',
    });

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Navigation' })).not.toBeInTheDocument();
      expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    });
    expect(menuButton).toHaveFocus();
  });

  it('closes the mobile navigation after selecting a section', async () => {
    renderNavigation();
    const menuButton = screen.getByRole('button', { name: 'Toggle navigation menu' });

    fireEvent.click(menuButton);
    const mobileNavigation = screen.getByRole('navigation', { name: 'Mobile navigation' });
    const aboutLink = within(mobileNavigation).getByRole('link', { name: 'About' });
    expect(aboutLink).toHaveAttribute('href', '#about');
    fireEvent.click(aboutLink);

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Navigation' })).not.toBeInTheDocument();
      expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    });
  });
});
