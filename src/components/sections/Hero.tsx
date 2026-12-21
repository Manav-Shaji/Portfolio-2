import { ArrowUpRight, Mail } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Marquee } from '@/components/ui/Marquee';
import { SocialLinks } from '@/components/ui/SocialLinks';
import { site } from '@/data/site';

export function Hero() {
  return (
    <>
      <section className="grid grid-cols-[1fr_auto] items-center gap-y-5 py-9 sm:py-[var(--hero-space)] md:gap-x-8">
        <Image
          src="/avatar.svg"
          alt=""
          width={240}
          height={240}
          className="col-start-2 row-start-1 w-16 sm:w-24 md:row-end-4 md:w-48 lg:w-60"
        />
        <p className="section-tag col-start-1 row-start-1 flex items-center gap-2 text-[var(--text-muted)]">
          <span className="status-dot size-2 shrink-0 rounded-full bg-[var(--accent-foreground)]" />
          Seeking full-stack roles
        </p>
        <div className="col-span-full md:col-span-1">
          <h1 className="hero-heading font-semibold">
            Hi, I’m <span className="text-[var(--accent-foreground)]">Manav.</span>
          </h1>
          <p className="mt-4 max-w-[35ch] text-lg leading-relaxed text-[var(--text-muted)] sm:text-2xl">
            I build responsive web apps, from the interface to the API.
          </p>
        </div>
        <div className="col-span-full md:col-span-1">
          <div className="flex flex-wrap items-center gap-2 text-sm font-medium sm:gap-4">
            {site.resumeUrl && (
              <a
                href={site.resumeUrl}
                className="mint-cta inline-flex min-h-12 items-center justify-center gap-1 rounded-lg bg-[var(--accent)] px-3 hover:bg-[var(--accent-hover)] sm:px-5"
              >
                View Résumé <ArrowUpRight aria-hidden="true" size={16} />
              </a>
            )}
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-3 hover:bg-[var(--surface-raised)] sm:px-5"
            >
              Contact <Mail aria-hidden="true" size={16} />
            </Link>
            <Link href="/work" className="inline-flex min-h-11 items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text)]">
              View Projects <ArrowUpRight aria-hidden="true" size={15} />
            </Link>
          </div>
          <div className="mt-3 flex sm:mt-5">
            <SocialLinks size="md" />
          </div>
        </div>
      </section>
      <Marquee items={site.marquee} />
    </>
  );
}
