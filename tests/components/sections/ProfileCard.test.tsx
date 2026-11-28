import { fireEvent, render, screen, within } from '@testing-library/react';
import { aboutStatement, focusPoints, introStats, profile, site } from '@/data/site';
import { ProfileCard } from '@/components/sections/ProfileCard';

describe('ProfileCard', () => {
  it('opens the profile and shows the available profile information', () => {
    render(<ProfileCard />);

    const trigger = screen.getByRole('button', {
      name: new RegExp(profile.name),
    });
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    expect(within(trigger).getByText('MS')).toBeInTheDocument();
    expect(screen.getByText('Tap to read more')).toBeInTheDocument();

    fireEvent.click(trigger);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveClass('rounded-lg');
    expect(dialog).not.toHaveClass('shadow-2xl');
    expect(within(dialog).getByRole('heading', { level: 3, name: profile.name }))
      .toBeInTheDocument();
    expect(within(dialog).getByText(aboutStatement)).toBeInTheDocument();
    for (const focusPoint of focusPoints) {
      expect(within(dialog).getByText(focusPoint)).toBeInTheDocument();
    }
    for (const [label, value] of introStats) {
      expect(within(dialog).getByText(label)).toBeInTheDocument();
      expect(within(dialog).getByText(value)).toBeInTheDocument();
    }
    for (const social of site.socials) {
      const link = within(dialog).getByRole('link', { name: social.label });
      expect(link).toHaveAttribute('href', social.href);
      if (social.icon === 'mail') {
        expect(link).not.toHaveAttribute('target');
      } else {
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      }
    }
    expect(within(dialog).getByRole('link', { name: 'Download resume' }))
      .toHaveAttribute('href', site.resumeUrl);
  });

  it('replaces a failed portrait with the initials placeholder', () => {
    render(<ProfileCard image="/missing-profile.jpg" />);

    fireEvent.error(
      screen.getByRole('img', { name: 'Portrait of Manav Shaji' }),
    );

    expect(screen.getByText('MS')).toBeInTheDocument();
  });
});
