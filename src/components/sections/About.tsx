import { ProfileCard } from './ProfileCard';
import { aboutStatement, introStats } from '@/data/site';
import { getProfileImage } from '@/lib/profileImage';

export function About() {
  const profileImage = getProfileImage();

  return (
    <section id="about" className="py-[var(--section-space)]">
      <div className="mb-10 flex items-end justify-between gap-4 border-b border-[var(--border)] pb-4">
        <h2 className="section-title font-semibold text-[var(--text)]">
          <span className="section-index" aria-hidden="true">
            01 —{' '}
          </span>
          <span className="section-title-word">About</span>
        </h2>
      </div>
      <div className="grid gap-12 md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="max-w-xl text-lg leading-8 text-[var(--text-muted)]">
            {aboutStatement}
          </p>
          <div className="mt-8 flex flex-wrap gap-4 border-t border-[var(--border)] pt-4 text-sm text-[var(--text-muted)]">
            <span className="border-l border-[var(--border)] pl-3">
              Performance-aware
            </span>
            <span className="border-l border-[var(--border)] pl-3">
              Accessible UI
            </span>
            <span className="border-l border-[var(--border)] pl-3">
              Practical engineering
            </span>
          </div>
        </div>

        <ProfileCard image={profileImage} />
      </div>

      <dl className="mt-12 grid border-y border-[var(--border)] sm:grid-cols-3" aria-label="Profile statistics">
        {introStats.map(([label, value]) => (
          <div key={label} className="border-b border-[var(--border)] px-0 py-5 sm:border-b-0 sm:border-r sm:px-6 sm:first:pl-0 sm:last:border-r-0 sm:last:pr-0">
            <dt className="text-xs text-[var(--text-muted)]">{label}</dt>
            <dd className="mt-2 text-lg font-medium text-[var(--text)]">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
