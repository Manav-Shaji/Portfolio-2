import { fireEvent, render, screen, within } from '@testing-library/react';
import { projects } from '@/data/projects';
import { Work } from './Work';

describe('Work', () => {
  it('keeps project destinations inside the opened dialog', () => {
    render(<Work />);

    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(projects.length);

    for (const card of cards) {
      expect(card).toHaveAttribute('data-has-link', 'false');
      expect(within(card).getByRole('button')).toHaveAttribute(
        'aria-haspopup',
        'dialog',
      );
      expect(within(card).queryByRole('link')).not.toBeInTheDocument();
      expect(within(card).queryByText('Case study')).not.toBeInTheDocument();
    }

    fireEvent.click(within(cards[0]).getByRole('button'));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Case study coming soon')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'View case study' })).not.toBeInTheDocument();
  });
});
