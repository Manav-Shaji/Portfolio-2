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

    const emailLink = screen.getByRole('link', {
      name: 'Email, opens Gmail in a new tab',
    });
    expect(emailLink).toHaveAttribute('target', '_blank');
    expect(emailLink).toHaveAttribute('rel', 'noopener noreferrer');
    expect(emailLink).toHaveAttribute(
      'href',
      'https://mail.google.com/mail/?view=cm&fs=1&to=manav.shaji.m%40gmail.com',
    );
  });
});
