import { Reveal } from '@/components/effects/Reveal';
import { projects } from '@/data/projects';
import { getProjectImage } from '@/lib/projectImages';
import { ProjectCard } from './ProjectCard';

export function Work() {
  const projectCards = projects.map((project) => ({
    ...project,
    image: project.image ?? getProjectImage(project.name) ?? undefined,
  }));

  return (
    <section id="work" className="py-[4.5rem] md:py-[5.25rem]">
      <div className="mb-10 flex items-center justify-between gap-4">
        <h2
          aria-label="Work"
          className="section-title text-3xl font-semibold tracking-[-0.04em] text-[var(--text)]"
        >
          <Reveal variant="mask" as="span" underline>
            <span className="section-index" aria-hidden="true">
              02 —{' '}
            </span>
            <span className="section-title-word section-title-keyword">Work</span>
          </Reveal>
        </h2>
      </div>

      <Reveal variant="stagger" className="grid gap-5 lg:grid-cols-3">
        {projectCards.map((project) => (
          <ProjectCard key={project.name} project={project} />
        ))}
      </Reveal>
    </section>
  );
}
