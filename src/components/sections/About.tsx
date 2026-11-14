import { Reveal } from '@/components/effects/Reveal';
import { AboutParagraph } from './AboutParagraph';
import { ProfileCard } from './ProfileCard';
import { aboutStatement, introStats } from '@/data/site';
import { getProfileImage } from '@/lib/profileImage';

export function About() {
  const profileImage = getProfileImage();

  return (
    <section id="about" className="py-[4.5rem] md:py-[5.25rem]">
      <div className="mb-8 flex flex-col items-start gap-2">
        <span className="section-tag">01</span>
        <h2 className="section-title text-3xl font-semibold tracking-[-0.04em] text-[var(--text)]">
          <Reveal variant="mask" as="span" underline>
            <span className="section-title-word section-title-keyword">About</span>
          </Reveal>
        </h2>
      </div>
      <div className="grid gap-10 md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <AboutParagraph text={aboutStatement} />
          <div className="mt-6 flex flex-wrap gap-3 text-sm text-[var(--text-muted)]">
            <span className="rounded-full border border-[var(--border)] px-3 py-1.5">
              Performance-first
            </span>
            <span className="rounded-full border border-[var(--border)] px-3 py-1.5">
              Accessible interfaces
            </span>
            <span className="rounded-full border border-[var(--border)] px-3 py-1.5">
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
            className="premium-border premium-card rounded-2xl border border-[var(--border)] bg-[rgba(255,255,255,0.02)] p-4"
          >
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
              {label}
            </p>
            <p className="mt-2 text-lg font-medium text-[var(--text)]">{value}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
