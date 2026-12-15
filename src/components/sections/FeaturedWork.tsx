import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { ProjectCard } from '@/components/sections/ProjectCard';
import { projects } from '@/data/projects';
import { getProjectImage } from '@/lib/projectImages';

export function FeaturedWork() {
  const featuredProjects = projects.slice(0, 3).map((project) => ({
    ...project,
    image: project.image ?? getProjectImage(project.name) ?? undefined,
  }));

  return (
    <section className="pb-[var(--section-space)]" aria-labelledby="featured-work-heading">
      <div className="mb-12 flex items-end justify-between gap-4 border-b border-[var(--border)] pb-4">
        <h2
          id="featured-work-heading"
          className="section-title font-semibold text-[var(--text)]"
        >
          <span className="section-index" aria-hidden="true">02 — </span>
          <span className="section-title-word">Featured work</span>
        </h2>
        <Link
          href="/work"
          className="inline-flex min-h-11 items-center gap-1 text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text)] focus-visible:text-[var(--text)] active:text-[var(--accent-foreground)]"
        >
          All projects
          <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
      <div className="project-grid">
        {featuredProjects.map((project) => (
          <ProjectCard key={project.name} project={project} />
        ))}
      </div>
    </section>
  );
}
