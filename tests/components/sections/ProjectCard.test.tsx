import {
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { projects } from '@/data/projects';
import { ProjectCard } from '@/components/sections/ProjectCard';

describe('ProjectCard', () => {
  it('uses a concise project-specific name for every dialog trigger', () => {
    render(
      <>
        {projects.map((project) => (
          <ProjectCard key={project.name} project={project} />
        ))}
      </>,
    );

    for (const project of projects) {
      const accessibleName = `Open project details for ${project.name}`;
      const trigger = screen.getByRole('button', { name: accessibleName });

      expect(trigger).toHaveAccessibleName(accessibleName);
      expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    }
  });

  it('opens accessible project details from its image-fallback card', () => {
    render(<ProjectCard project={projects[0]} />);

    const trigger = screen.getByRole('button', { name: /UrbanLedger/ });
    expect(trigger).toHaveAttribute('type', 'button');
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    expect(within(trigger).getByText('Project preview unavailable')).toBeInTheDocument();
    expect(within(trigger).getAllByText('Finance dashboard')).not.toHaveLength(0);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(trigger);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(within(dialog).getByRole('heading', { level: 3, name: 'UrbanLedger' }))
      .toBeInTheDocument();
    expect(within(dialog).getByText(projects[0].summary)).toBeInTheDocument();
    expect(within(dialog).getByRole('list', { name: 'Technology stack' }))
      .toBeInTheDocument();
    expect(within(dialog).getAllByRole('listitem')).toHaveLength(
      projects[0].stack.length,
    );
    expect(within(dialog).getByText('Case study coming soon')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close project details' })).toHaveFocus();
  });

  it('replaces a failed project image with its initials placeholder', () => {
    render(
      <ProjectCard project={{ ...projects[0], image: '/missing-project.jpg' }} />,
    );

    fireEvent.error(screen.getByRole('img', { name: 'UrbanLedger' }));

    expect(screen.getByText('Project preview unavailable')).toBeInTheDocument();
  });

  it('closes the dialog on Escape and returns focus to the card', () => {
    render(<ProjectCard project={projects[0]} />);
    const trigger = screen.getByRole('button', { name: /UrbanLedger/ });

    fireEvent.click(trigger);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.style.overflow).not.toBe('hidden');
    expect(trigger).toHaveFocus();
  });
});
