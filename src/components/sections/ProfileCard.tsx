'use client';

import { useCallback, useId, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import { aboutStatement, focusPoints, introStats, profile, site } from '@/data/site';
import { useModalBehavior } from '@/hooks/useModalBehavior';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

type Props = {
  image?: string | null;
};

const subscribeToMount = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;
const placeholderStyle = {
  background:
    'radial-gradient(circle at 35% 25%, color-mix(in srgb, var(--accent) 18%, var(--surface-raised)), var(--surface-raised) 72%)',
};

export function ProfileCard({ image }: Props) {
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
  const profileId = useId();
  const layoutId = `profile-card-${profileId}`;
  const dialogTitleId = `${profileId}-title`;
  const onClose = useCallback(() => setIsOpen(false), []);

  useModalBehavior({ isOpen, onClose, triggerRef, closeRef, dialogRef });

  const portrait =
    image && !imageFailed ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt="Portrait of Manav Shaji"
        className="h-full w-full object-cover transition-transform duration-500 motion-reduce:transition-none group-hover:scale-105 motion-reduce:group-hover:scale-100"
        onError={() => setImageFailed(true)}
      />
    ) : (
      <span
        aria-hidden="true"
        className="flex h-full w-full items-center justify-center"
        style={placeholderStyle}
      >
        <span className="font-mono text-6xl font-medium tracking-[-0.08em] text-[var(--accent)]">
          MS
        </span>
      </span>
    );

  return (
    <article className="premium-border premium-card relative overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--surface)]">
      <motion.button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        layoutId={layoutId}
        onClick={() => setIsOpen(true)}
        transition={{ duration: transitionDuration, ease: 'easeOut' }}
        className="group relative z-[1] block h-80 w-full cursor-pointer overflow-hidden text-left transition-colors hover:bg-[var(--surface)] active:bg-[var(--surface-raised)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)]"
      >
        <span className="absolute inset-0 block bg-[var(--surface-raised)]">
          {portrait}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent"
        />
        <span className="absolute inset-x-0 bottom-0 flex flex-col items-start p-5 sm:p-6">
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
            {profile.role}
          </span>
          <span className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text)]">
            {profile.name}
          </span>
          <span className="mt-4 inline-flex min-h-11 items-center rounded-full border border-[var(--border)] bg-[var(--surface)]/80 px-4 text-sm text-[var(--text)]">
            Tap to read more
          </span>
        </span>
      </motion.button>

      {isMounted &&
        isOpen &&
        createPortal(
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[color-mix(in_srgb,var(--bg)_82%,transparent)] p-4"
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
              className="relative grid h-[min(85dvh,48rem)] w-full max-w-5xl grid-rows-[16rem_minmax(0,1fr)] overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--surface)] shadow-2xl md:grid-cols-2 md:grid-rows-1"
            >
              <span className="block min-h-0 overflow-hidden bg-[var(--surface-raised)]">
                {portrait}
              </span>

              <section
                data-lenis-prevent
                className="min-h-0 overflow-y-auto p-6 sm:p-8"
              >
                <motion.div
                  initial={{
                    opacity: 0,
                    y: prefersReducedMotion ? 0 : 16,
                  }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: transitionDuration,
                    delay: prefersReducedMotion ? 0 : 0.08,
                  }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
                      {profile.role}
                    </p>
                    <h3
                      id={dialogTitleId}
                      className="text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl"
                    >
                      {profile.name}
                    </h3>
                    <p className="text-sm leading-7 text-[var(--text-muted)]">
                      {aboutStatement}
                    </p>
                  </div>

                  <div>
                    <h4 className="mb-3 text-sm font-semibold text-[var(--text)]">
                      Current focus
                    </h4>
                    <ul className="space-y-3 text-sm leading-6 text-[var(--text-muted)]">
                      {focusPoints.map((point) => (
                        <li key={point} className="flex items-start gap-3">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <dl
                    aria-label="Profile statistics"
                    className="grid gap-3 sm:grid-cols-3"
                  >
                    {introStats.map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] p-3"
                      >
                        <dt className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                          {label}
                        </dt>
                        <dd className="mt-1 text-sm font-medium text-[var(--text)]">
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <div className="flex flex-wrap items-center gap-4 border-t border-[var(--border)] pt-5">
                    {site.resumeUrl && (
                      <a
                        href={site.resumeUrl}
                        download
                        className="inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-4 text-sm font-medium text-[#050505] transition-colors hover:bg-[var(--accent-hover)] active:translate-y-px motion-reduce:active:translate-y-0"
                      >
                        Download resume
                      </a>
                    )}
                    <ul
                      aria-label="Social links"
                      className="flex flex-wrap gap-x-4 gap-y-2 text-sm"
                    >
                      {site.socials.map((social) => (
                        <li key={social.label}>
                          <a
                            href={social.href}
                            className="inline-flex min-h-11 items-center text-[var(--text-muted)] transition-colors hover:text-[var(--accent)] focus-visible:text-[var(--accent)] active:text-[var(--accent)]"
                          >
                            {social.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              </section>

              <button
                ref={closeRef}
                type="button"
                aria-label="Close profile details"
                onClick={onClose}
                className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-95 motion-reduce:active:scale-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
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
