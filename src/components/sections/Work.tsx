import { projects } from '@/data/projects';
import { getProjectImage } from '@/lib/projectImages';
import { ProjectCard } from './ProjectCard';

export function Work() {
  const projectCards = projects.map((project) => ({
    ...project,
    image: project.image ?? getProjectImage(project.name) ?? undefined,
  }));

  return (
    <section id="work" className="py-[var(--section-space)]">
      <div className="mb-12 flex items-end justify-between gap-4 border-b border-[var(--border)] pb-4">
        <h2
          aria-label="Work"
          className="section-title font-semibold text-[var(--text)]"
        >
          <span className="section-index" aria-hidden="true">02 — </span>
          <span className="section-title-word">Work</span>
        </h2>
        <span className="hidden text-sm text-[var(--text-muted)] sm:block">
          Selected project work
        </span>
      </div>

      <div className="project-grid">
        {projectCards.map((project) => (
          <ProjectCard key={project.name} project={project} />
        ))}
      </div>
    </section>
  );
}
