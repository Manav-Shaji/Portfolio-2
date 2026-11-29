import { miniProjects, projects } from '@/data/projects';
import type { Project } from '@/data/projects';
import { getProjectImage } from '@/lib/projectImages';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/primitives/tabs';
import { ProjectCard } from './ProjectCard';

function getProjectCards(items: readonly Project[]) {
  return items.map((project) => ({
    ...project,
    image: project.image ?? getProjectImage(project.name) ?? undefined,
  }));
}

export function Work() {
  const projectCards = getProjectCards(projects);
  const miniProjectCards = getProjectCards(miniProjects);

  return (
    <section id="work" className="pt-0 pb-[var(--section-space)]">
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

      <Tabs defaultValue="main" className="gap-5">
        <TabsList
          aria-label="Project types"
          className="h-auto min-h-11 w-full flex-wrap justify-start gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1 sm:w-fit"
        >
          <TabsTrigger
            value="main"
            className="min-h-11 flex-none rounded border-0 px-4 text-[var(--text-muted)] hover:text-[var(--text)] data-active:border data-active:border-[var(--border)] data-active:bg-[var(--surface-raised)] data-active:text-[var(--text)] data-active:shadow-none focus-visible:border-[var(--text-muted)] focus-visible:ring-2 focus-visible:ring-[var(--text-muted)] focus-visible:outline-transparent!"
          >
            Main Projects
          </TabsTrigger>
          <TabsTrigger
            value="mini"
            className="min-h-11 flex-none rounded border-0 px-4 text-[var(--text-muted)] hover:text-[var(--text)] data-active:border data-active:border-[var(--border)] data-active:bg-[var(--surface-raised)] data-active:text-[var(--text)] data-active:shadow-none focus-visible:border-[var(--text-muted)] focus-visible:ring-2 focus-visible:ring-[var(--text-muted)] focus-visible:outline-transparent!"
          >
            Mini Projects
          </TabsTrigger>
        </TabsList>

        <TabsContent value="main">
          <div className="project-grid">
            {projectCards.map((project) => (
              <ProjectCard key={project.name} project={project} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="mini">
          {miniProjectCards.length > 0 ? (
            <div className="project-grid">
              {miniProjectCards.map((project) => (
                <ProjectCard key={project.name} project={project} />
              ))}
            </div>
          ) : (
            <p className="border-t border-[var(--border)] pt-6 text-sm text-[var(--text-muted)]">
              Mini projects will be added here
            </p>
          )}
        </TabsContent>
      </Tabs>
    </section>
  );
}
