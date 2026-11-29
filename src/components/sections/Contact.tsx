import { z } from 'zod';
import { ContactInfoCard } from './ContactInfoCard';
import { ContactFormLoader } from './ContactFormLoader';
import { site } from '@/data/site';

const configuredEmailSchema = z.string().email();

function isEmailConfigured(): boolean {
  const gmailUser = process.env.GMAIL_USER?.trim();
  const recipient = process.env.CONTACT_EMAIL?.trim();

  return Boolean(
    gmailUser &&
      process.env.GMAIL_APP_PASSWORD?.trim() &&
      recipient &&
      configuredEmailSchema.safeParse(gmailUser).success &&
      configuredEmailSchema.safeParse(recipient).success,
  );
}

function DirectEmailCard() {
  return (
    <a
      href={`mailto:${site.email}`}
      className="relative flex min-h-[35rem] items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6 text-sm font-medium text-[var(--text)] transition-colors hover:border-[var(--text-muted)] hover:bg-[var(--surface-raised)] md:min-h-[29.25rem]"
    >
      Send an email directly
    </a>
  );
}

export function Contact() {
  const emailConfigured = isEmailConfigured();

  return (
    <section id="contact" className="py-[var(--section-space)]">
      <div className="mb-8 flex items-center gap-3">
        <h2
          aria-label="Contact"
          className="section-title font-semibold text-[var(--text)]"
        >
          <span className="section-index" aria-hidden="true">
            04 —{' '}
          </span>
          <span className="section-title-word">Contact</span>
        </h2>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <ContactInfoCard />
        {emailConfigured ? <ContactFormLoader /> : <DirectEmailCard />}
      </div>
    </section>
  );
}
