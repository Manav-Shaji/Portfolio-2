import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { projects } from '@/data/projects';
import { Work } from '@/components/sections/Work';

describe('Work', () => {
  it('switches between main and mini projects with mouse and keyboard', async () => {
    render(<Work />);

    const mainTab = screen.getByRole('tab', { name: 'Main Projects' });
    const miniTab = screen.getByRole('tab', { name: 'Mini Projects' });

    expect(mainTab).toHaveAttribute('aria-selected', 'true');
    let activePanel = screen.getByRole('tabpanel');
    const mainProjectText = within(activePanel)
      .getAllByRole('article')
      .map((article) => article.textContent ?? '');
    expect(mainProjectText).toEqual(
      projects.map(({ name }) => expect.stringContaining(name)),
    );

    fireEvent.mouseDown(miniTab, { button: 0, ctrlKey: false });
    expect(miniTab).toHaveAttribute('aria-selected', 'true');
    activePanel = screen.getByRole('tabpanel');
    const demoProjectNames = [
      'Demo Task Tracker',
      'Demo Weather Dashboard',
      'Demo Recipe Finder',
    ];
    expect(within(activePanel).getAllByRole('article')).toHaveLength(demoProjectNames.length);
    for (const name of demoProjectNames) {
      expect(
        within(activePanel).getByRole('button', {
          name: `Open project details for ${name}`,
        }),
      ).toBeInTheDocument();
    }

    fireEvent.keyDown(miniTab, { key: 'ArrowLeft' });
    await waitFor(() => expect(mainTab).toHaveFocus());
    expect(mainTab).toHaveAttribute('aria-selected', 'true');
  });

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
