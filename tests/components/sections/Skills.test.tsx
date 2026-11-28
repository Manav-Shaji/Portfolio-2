import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Skills } from '@/components/sections/Skills';

describe('Skills', () => {
  it('switches skill groups with arrow keys and exposes only the selected group', async () => {
    render(<Skills />);

    const frontendTab = screen.getByRole('tab', { name: 'Frontend' });
    const backendTab = screen.getByRole('tab', { name: 'Backend' });

    expect(frontendTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('React');

    fireEvent.keyDown(frontendTab, { key: 'ArrowRight' });

    await waitFor(() => expect(backendTab).toHaveAttribute('aria-selected', 'true'));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Node.js');
    expect(screen.getByRole('tabpanel')).not.toHaveTextContent('React');
  });
});
