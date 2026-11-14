'use client';

import { useEffect, useState } from 'react';
import type { MouseEvent } from 'react';
import { Download, Menu, X } from 'lucide-react';
import { Button } from '@/components/primitives/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/primitives/sheet';
import { navItems } from '@/data/navigation';
import { site } from '@/data/site';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { getLenisInstance } from '@/lib/scroll';

function scrollToSection(id: string, reducedMotion: boolean) {
  const section = document.getElementById(id);
  if (!section) return;

  if (!section.hasAttribute('tabindex')) {
    section.tabIndex = -1;
  }

  const focusSection = () => section.focus({ preventScroll: true });
  const lenis = getLenisInstance();
  if (lenis) {
    lenis.scrollTo(section, { onComplete: focusSection });
    return;
  }

  section.scrollIntoView({
    behavior: reducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });
  window.requestAnimationFrame(focusSection);
}

export function Navigation() {
  const reducedMotion = usePrefersReducedMotion();
  const [activeSection, setActiveSection] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      let animationFrame: number | null = null;

      const updateActiveSection = () => {
        animationFrame = null;
        const markerY = window.innerHeight * 0.35;
        let currentSection = '';

        navItems.forEach((item) => {
          const section = document.getElementById(item.id);
          if (section && section.getBoundingClientRect().top <= markerY) {
            currentSection = item.id;
          }
        });

        setActiveSection(currentSection);
      };

      const scheduleUpdate = () => {
        if (animationFrame === null) {
          animationFrame = window.requestAnimationFrame(updateActiveSection);
        }
      };

      window.addEventListener('scroll', scheduleUpdate, { passive: true });
      window.addEventListener('resize', scheduleUpdate, { passive: true });
      scheduleUpdate();

      return () => {
        window.removeEventListener('scroll', scheduleUpdate);
        window.removeEventListener('resize', scheduleUpdate);
        if (animationFrame !== null) {
          window.cancelAnimationFrame(animationFrame);
        }
      };
    }

    const sectionIds: string[] = [...navItems.map((item) => item.id), 'home'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visibleEntry) setActiveSection(visibleEntry.target.id);
      },
      {
        rootMargin: '-20% 0px -55% 0px',
        threshold: [0.2, 0.4, 0.7],
      },
    );

    sectionIds.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  const navigateTo = (id: string) => {
    scrollToSection(id, reducedMotion);
    setMenuOpen(false);
  };

  const handleSectionLinkClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    window.history.pushState(null, '', `#${id}`);
    navigateTo(id);
  };

  return (
    <>
      <header className="sticky top-0 z-40 mx-auto w-full max-w-6xl px-4 pb-2 pt-4 md:px-6">
        <div
          data-site-nav
          className="premium-border premium-navbar rounded-full border border-[var(--border)] bg-[rgba(5,5,5,0.78)] px-4 py-3 shadow-[0_12px_38px_rgba(0,0,0,0.28)] backdrop-blur-xl"
        >
          <nav className="flex items-center justify-between gap-3">
            <a
              href="#home"
              className="flex items-center gap-2 text-left"
              aria-label="MS Manav Shaji"
              onClick={(event) => handleSectionLinkClick(event, 'home')}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[rgba(255,255,255,0.02)] font-mono text-[0.75rem] font-medium text-[var(--accent-hover)]">
                MS
              </span>
              <span className="text-sm font-medium tracking-[0.12em] text-[var(--text)] uppercase">
                Manav Shaji
              </span>
            </a>

            <div className="hidden items-center gap-6 md:flex">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={activeSection === item.id ? 'location' : undefined}
                  onClick={(event) => handleSectionLinkClick(event, item.id)}
                  className={`group relative inline-flex min-h-11 items-center text-sm text-[var(--text-muted)] transition-colors duration-200 hover:text-[var(--text)] active:text-[var(--accent)] ${
                    activeSection === item.id ? 'text-[var(--text)]' : ''
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute -bottom-2 left-0 h-px w-full origin-center bg-[var(--accent)] transition-[transform,opacity] duration-200 motion-reduce:transition-none ${
                      activeSection === item.id
                        ? 'scale-x-100 opacity-100'
                        : 'scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-100 group-focus-visible:scale-x-100 group-focus-visible:opacity-100'
                    }`}
                  />
                </a>
              ))}
            </div>

            <div className="hidden items-center gap-3 md:flex">
              {site.resumeUrl !== null && (
                <a
                  href={site.resumeUrl}
                  download
                  className="mint-cta premium-border inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-sm text-[#050505] transition-colors hover:bg-[var(--accent-hover)] hover:brightness-110 hover:shadow-[0_0_20px_rgba(126,240,192,0.2)] active:translate-y-px motion-reduce:active:translate-y-0"
                >
                  Resume
                  <Download className="h-4 w-4" />
                </a>
              )}
            </div>

            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-expanded={menuOpen}
                  aria-label="Toggle mobile navigation"
                  className="premium-border min-h-11 min-w-11 rounded-full border border-[var(--border)] text-[var(--text)] md:hidden"
                >
                  {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-[min(20rem,calc(100vw-2rem))] border-l border-[var(--border)] bg-[var(--bg)] p-6 text-[var(--text)]"
              >
                <SheetHeader className="px-0 pb-2 pt-8">
                  <SheetTitle className="text-left text-base font-semibold tracking-[0.04em] text-[var(--text)]">
                    Site navigation
                  </SheetTitle>
                  <SheetDescription className="text-left text-[var(--text-muted)]">
                    Choose a section or download the resume.
                  </SheetDescription>
                </SheetHeader>
                <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
                  {navItems.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      aria-current={activeSection === item.id ? 'location' : undefined}
                      onClick={(event) => handleSectionLinkClick(event, item.id)}
                      className={`flex min-h-11 items-center rounded-full px-3 text-left text-sm text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-raised)] hover:text-[var(--text)] active:text-[var(--accent)] ${
                        activeSection === item.id
                          ? 'bg-[color-mix(in_srgb,var(--accent)_8%,transparent)] text-[var(--text)]'
                          : ''
                      }`}
                    >
                      {item.label}
                    </a>
                  ))}
                  {site.resumeUrl !== null && (
                    <a
                      href={site.resumeUrl}
                      download
                      onClick={() => setMenuOpen(false)}
                      className="mint-cta premium-border mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-sm text-[#050505] transition-[filter,box-shadow] hover:brightness-110 hover:shadow-[0_0_20px_rgba(126,240,192,0.2)]"
                    >
                      Resume
                      <Download className="h-4 w-4" />
                    </a>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
          </nav>

        </div>
      </header>
    </>
  );
}
