import { render, screen } from '@testing-library/react';
import { SocialLinks } from '@/components/ui/SocialLinks';

describe('SocialLinks', () => {
  it('protects external social links with explicit new-tab attributes', () => {
    render(<SocialLinks size="md" />);

    for (const name of ['GitHub', 'LinkedIn']) {
      const link = screen.getByRole('link', { name });
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }

    expect(screen.getByRole('link', { name: 'Email' })).not.toHaveAttribute('target');
  });
});
