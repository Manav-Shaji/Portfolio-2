import { fireEvent, render, screen } from '@testing-library/react';
import { Marquee } from './Marquee';

describe('Marquee', () => {
  it('exposes an accessible technology list and a pause/resume control', () => {
    render(<Marquee items={['React', 'TypeScript']} />);

    const technologyList = screen.getByRole('list', { name: 'Technology highlights' });
    const pauseButton = screen.getByRole('button', { name: 'Pause technology ticker' });

    expect(technologyList).toHaveTextContent('React');
    expect(pauseButton).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(pauseButton);

    expect(screen.getByRole('button', { name: 'Resume technology ticker' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});
