import { ArrowUpRight, Mail } from 'lucide-react';
import { Marquee } from '@/components/ui/Marquee';
import { SocialLinks } from '@/components/ui/SocialLinks';
import { site } from '@/data/site';
import { HeroVisual } from './HeroVisual';

export function Hero() {
  return (
    <>
      <section className="relative py-[var(--hero-space)]">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)] lg:items-center">
          <div className="lg:col-span-2">
            <p className="section-tag mb-6 flex items-center gap-3 text-[var(--text-muted)]">
              <span className="status-dot inline-flex h-2 w-2 rounded-full bg-[var(--accent)]" />
              Available for frontend &amp; full-stack roles
            </p>

            <h1 className="hero-heading max-w-[26ch] font-semibold text-[var(--text)]">
              <span className="hero-word block">
                I build thoughtful digital experiences for people and products.
              </span>
              <span className="hero-word hero-accent block">Reliable software.</span>
            </h1>
          </div>

          <div className="max-w-[56ch]">
            <p className="mt-2 text-lg leading-8 text-[var(--text-muted)] md:text-xl">
              I’m Manav Shaji, a 2026 MCA graduate focused on creating clean interfaces, scalable
              products, and reliable engineering systems.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              <a
                href="#work"
                className="mint-cta inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-3 text-sm text-[#050505] transition-colors hover:bg-[var(--accent-hover)] active:bg-[var(--accent)]"
              >
                View projects
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href="#contact"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-5 py-3 text-sm font-medium text-[var(--text)] transition-colors hover:border-[var(--text-muted)] hover:bg-[var(--surface)] active:bg-[var(--surface-raised)]"
              >
                Let’s talk
                <Mail className="h-4 w-4" />
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <span className="font-mono text-xs text-[var(--text-muted)]">
                Find me on
              </span>
              <SocialLinks size="md" />
            </div>
          </div>

          <HeroVisual />
        </div>
      </section>
      <Marquee items={site.marquee} />
    </>
  );
}
