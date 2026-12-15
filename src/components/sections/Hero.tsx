import { ArrowUpRight, Mail } from 'lucide-react';
import Link from 'next/link';
import { Marquee } from '@/components/ui/Marquee';
import { SocialLinks } from '@/components/ui/SocialLinks';
import { site } from '@/data/site';

export function Hero() {
  return (
    <>
      <section className="relative py-[var(--hero-space)]">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)] lg:items-center">
          <div className="lg:col-span-2">
            <p className="section-tag mb-6 flex items-center gap-3 text-[var(--text-muted)]">
              <span className="status-dot inline-flex h-2 w-2 rounded-full bg-[var(--accent-foreground)]" />
              Seeking full-stack roles
            </p>

            <h1 className="hero-heading max-w-[18ch] font-semibold text-[var(--text)]">
               Full-Stack Development
              <span className="hero-accent block">for responsive web products</span>
            </h1>
          </div>

          <div className="max-w-[56ch]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link
                href="/work"
                className="mint-cta inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-3 text-sm text-[var(--primary-foreground)] transition-colors hover:bg-[var(--accent-hover)] active:bg-[var(--accent)]"
              >
                View projects
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-5 py-3 text-sm font-medium text-[var(--text)] transition-colors hover:border-[var(--text-muted)] hover:bg-[var(--surface)] active:bg-[var(--surface-raised)]"
              >
                Let’s talk
                <Mail className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <span className="font-mono text-xs text-[var(--text-muted)]">
                Profiles
              </span>
              <SocialLinks size="md" />
            </div>
          </div>

          <div
            role="group"
            aria-label="Frontend, application, and data technologies"
            className="hero-engineering-map w-full lg:max-w-[24rem] lg:justify-self-end"
          >
            <div className="engineering-map-header">
              <span>Development map</span>
              <span className="font-mono tabular-nums">01—03</span>
            </div>
            <div className="engineering-map-row">
              <span className="engineering-map-index">01</span>
              <div>
                <p>Interface</p>
                <span>React · Next.js · JavaScript</span>
              </div>
            </div>
            <div className="engineering-map-row">
              <span className="engineering-map-index">02</span>
              <div>
                <p>Application</p>
                <span>Node.js · REST APIs · Motion</span>
              </div>
            </div>
            <div className="engineering-map-row">
              <span className="engineering-map-index">03</span>
              <div>
                <p>Data</p>
                <span>PostgreSQL · Supabase</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Marquee items={site.marquee} />
    </>
  );
}
