import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@/components/ui/ThemeProvider';
import HomePage from '../../src/app/page';

describe('HomePage', () => {
  it('composes the portfolio sections and primary navigation', () => {
    const { container } = render(
      <ThemeProvider>
        <HomePage />
      </ThemeProvider>,
    );

    const skipLink = screen.getByRole('link', { name: 'Skip to content' });
    expect(screen.getByRole('main')).toHaveAttribute('id', 'home');
    expect(screen.getByRole('main')).toHaveAttribute('tabindex', '-1');
    expect(skipLink).toHaveAttribute('href', '#home');
    expect(container.querySelector('div')?.firstElementChild).toBe(skipLink);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(
      'Frontend and full-stack development',
    );
    expect(screen.queryByText(/thoughtful digital experiences/i)).not.toBeInTheDocument();
    expect(screen.queryByText('Reliable software')).not.toBeInTheDocument();
    expect(screen.queryByText('Skill group')).not.toBeInTheDocument();
    for (const id of ['about', 'work', 'skills', 'contact']) {
      expect(document.getElementById(id)).toBeInTheDocument();
    }
    expect(screen.getByRole('navigation', { name: 'Footer navigation' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to top' })).toHaveAttribute('href', '#home');
  });

});
