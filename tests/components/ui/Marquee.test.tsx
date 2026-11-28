import { render, screen } from '@testing-library/react';
import { Marquee } from '@/components/ui/Marquee';

describe('Marquee', () => {
  it('exposes a static accessible technology list', () => {
    render(<Marquee items={['React', 'TypeScript']} />);

    const technologyList = screen.getByRole('list', { name: 'Technology highlights' });

    expect(technologyList).toHaveTextContent('React');
    expect(technologyList).toHaveTextContent('TypeScript');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
