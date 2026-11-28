'use client';

import { useCallback, useId, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { ArrowUpRight, X } from 'lucide-react';
import { Badge } from '@/components/primitives/badge';
import type { Project } from '@/data/projects';
import { useModalBehavior } from '@/hooks/useModalBehavior';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

type Props = {
  project: Project;
};

const subscribeToMount = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;
const placeholderStyle = {
  background: 'var(--surface-raised)',
};

export function ProjectCard({ project }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const isMounted = useSyncExternalStore(
    subscribeToMount,
    getClientSnapshot,
    getServerSnapshot,
  );
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const transitionDuration = prefersReducedMotion ? 0 : 0.25;
  const projectId = useId();
  const layoutId = `project-card-${projectId}`;
  const dialogTitleId = `${projectId}-title`;
  const onClose = useCallback(() => setIsOpen(false), []);

  useModalBehavior({ isOpen, onClose, triggerRef, closeRef, dialogRef });

  const image = project.image && !imageFailed ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={project.image}
      alt={project.name}
      className="h-full w-full object-cover"
      onError={() => setImageFailed(true)}
    />
  ) : (
    <span className="project-preview-placeholder flex h-full w-full flex-col justify-between p-5" style={placeholderStyle}>
      <span className="flex items-center justify-between border-b border-[var(--border)] pb-3 text-xs text-[var(--text-muted)]">
        <span>{project.type}</span>
        <span className="font-mono tabular-nums">Preview</span>
      </span>
      <span className="block">
        <span className="block text-lg font-medium text-[var(--text)]">{project.name}</span>
        <span className="mt-2 block text-sm text-[var(--text-muted)]">
          Project preview unavailable
        </span>
      </span>
    </span>
  );

  return (
    <article
      data-project-card
      data-has-link={project.href ? 'true' : 'false'}
      className="project-card overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)]"
    >
      <motion.button
        ref={triggerRef}
        type="button"
        aria-label={`Open project details for ${project.name}`}
        aria-haspopup="dialog"
        layoutId={layoutId}
        onClick={() => setIsOpen(true)}
        transition={{ duration: transitionDuration, ease: 'easeOut' }}
        className="group relative z-[1] block w-full cursor-pointer overflow-hidden text-left transition-colors hover:bg-[var(--surface)] active:bg-[var(--surface-raised)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-foreground)]"
      >
        <span className="block h-48 overflow-hidden bg-[var(--surface-raised)]">
          {image}
        </span>
        <span className="block space-y-2 p-5 sm:p-6">
          <span className="block text-xs text-[var(--text-muted)]">
            {project.type}
          </span>
          <span className="block text-xl font-semibold tracking-tight text-[var(--text)]">
            {project.name}
          </span>
          <span className="line-clamp-2 block text-sm leading-6 text-[var(--text-muted)]">
            {project.summary}
          </span>
        </span>
      </motion.button>

      {isMounted &&
        isOpen &&
        createPortal(
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[color-mix(in_srgb,var(--bg)_82%,transparent)] p-4 sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: transitionDuration }}
          >
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={dialogTitleId}
              tabIndex={-1}
              layoutId={layoutId}
              transition={{ duration: transitionDuration, ease: 'easeOut' }}
              className="relative grid h-[min(85dvh,48rem)] w-full max-w-5xl grid-rows-[12rem_minmax(0,1fr)] overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)] md:grid-cols-2 md:grid-rows-1"
            >
              <span className="block min-h-0 overflow-hidden bg-[var(--surface-raised)]">
                {image}
              </span>

              <section
                data-lenis-prevent
                className="min-h-0 overflow-y-auto p-6 sm:p-8"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{
                    duration: transitionDuration,
                  }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <p className="text-xs text-[var(--text-muted)]">
                      {project.type}
                    </p>
                    <h3
                      id={dialogTitleId}
                      className="text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl"
                    >
                      {project.name}
                    </h3>
                    <p className="text-sm leading-7 text-[var(--text-muted)]">
                      {project.summary}
                    </p>
                  </div>

                  <ul
                    aria-label="Technology stack"
                    className="flex flex-wrap gap-2"
                  >
                    {project.stack.map((item) => (
                      <li key={item}>
                        <Badge
                          variant="outline"
                          className="border-[var(--border)] text-[var(--text-muted)]"
                        >
                          {item}
                        </Badge>
                      </li>
                    ))}
                  </ul>

                  {project.href ? (
                    <a
                      href={project.href}
                      className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[var(--accent-foreground)] transition-colors hover:text-[var(--accent-foreground)] focus-visible:text-[var(--accent-foreground)] active:text-[var(--text)]"
                    >
                      View case study
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                    </a>
                  ) : (
                    <p className="text-sm text-[var(--text-muted)]">
                      Case study coming soon
                    </p>
                  )}
                </motion.div>
              </section>

              <button
                ref={closeRef}
                type="button"
                aria-label="Close project details"
                onClick={onClose}
                className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:border-[var(--text-muted)] hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-foreground)]"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </motion.div>
          </motion.div>,
          document.body,
        )}
    </article>
  );
}
