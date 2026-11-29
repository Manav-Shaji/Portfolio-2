import { render, screen } from '@testing-library/react';
import { Marquee } from '@/components/ui/Marquee';

describe('Marquee', () => {
  it('exposes a static accessible technology list', () => {
    render(<Marquee items={['React', 'TypeScript']} />);

    const technologyList = screen.getByRole('list', { name: 'Technology highlights' });
    const visualList = document.querySelector('.tech-marquee-list');

    expect(technologyList).toHaveTextContent('React');
    expect(technologyList).toHaveTextContent('TypeScript');
    expect(visualList).toHaveStyle('--tech-marquee-columns: 2');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
