import { Reveal } from '@/components/effects/Reveal';
import { AboutParagraph } from './AboutParagraph';
import { ProfileCard } from './ProfileCard';
import { aboutStatement, introStats } from '@/data/site';
import { getProfileImage } from '@/lib/profileImage';

export function About() {
  const profileImage = getProfileImage();

  return (
    <section id="about" className="py-[var(--section-space)]">
      <div className="mb-8 flex flex-col items-start gap-2">
        <span className="section-tag">01</span>
        <h2 className="section-title font-semibold text-[var(--text)]">
          <Reveal variant="mask" as="span" underline>
            <span className="section-title-word section-title-keyword">About</span>
          </Reveal>
        </h2>
      </div>
      <div className="grid gap-10 md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <AboutParagraph text={aboutStatement} />
          <div className="mt-6 flex flex-wrap gap-4 text-sm text-[var(--text-muted)]">
            <span className="border-l border-[var(--border)] pl-3">
              Performance-first
            </span>
            <span className="border-l border-[var(--border)] pl-3">
              Accessible interfaces
            </span>
            <span className="border-l border-[var(--border)] pl-3">
              Pragmatic engineering
            </span>
          </div>
        </div>

        <ProfileCard image={profileImage} />
      </div>

      <Reveal
        variant="stagger"
        className="gradient-divider mt-8 grid gap-4 pt-6 sm:grid-cols-3"
      >
        {introStats.map(([label, value]) => (
          <div
            key={label}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4"
          >
            <p className="text-xs text-[var(--text-muted)]">
              {label}
            </p>
            <p className="mt-2 text-lg font-medium text-[var(--text)]">{value}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
