import type { CSSProperties } from 'react';
import { z } from 'zod';
import { ContactFormLoader } from './ContactFormLoader';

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

type ContactStyles = CSSProperties &
  Record<
    | '--contact-shell'
    | '--contact-shell-text'
    | '--contact-shell-muted'
    | '--contact-paper'
    | '--contact-paper-ink'
    | '--contact-paper-muted'
    | '--contact-paper-line'
    | '--contact-paper-rule'
    | '--contact-input-bg'
    | '--contact-input-border'
    | '--contact-input-text'
    | '--contact-input-placeholder'
    | '--contact-mint'
    | '--contact-ink'
    | '--contact-error',
    string
  >;

const contactStyles: ContactStyles = {
  '--contact-shell': '#050505',
  '--contact-shell-text': '#ECEEEA',
  '--contact-shell-muted': '#A8ADA6',
  '--contact-paper': '#f1f2f4',
  '--contact-paper-ink': '#303945',
  '--contact-paper-muted': '#5D6776',
  '--contact-paper-line': '#C4CAD2',
  '--contact-paper-rule': '#C4CAD2',
  '--contact-input-bg': '#191919',
  '--contact-input-border': '#41464E',
  '--contact-input-text': '#ECEEEA',
  '--contact-input-placeholder': '#A8ADA6',
  '--contact-mint': '#7ef0c0',
  '--contact-ink': '#121412',
  '--contact-error': '#fca5a5',
};

export function Contact() {
  const emailConfigured = isEmailConfigured();

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="pt-0 pb-[var(--section-space)]"
    >
      <div className="mb-10 flex items-end justify-between gap-4 border-b border-[var(--border)] pb-4">
        <h2
          id="contact-heading"
          aria-label="Contact"
          className="section-title font-semibold text-[var(--text)]"
        >
          <span className="section-index" aria-hidden="true">
            04 —{' '}
          </span>
          <span className="section-title-word">Contact</span>
        </h2>
      </div>
      <div className="mx-auto w-full max-w-5xl">
        <div
          className="w-full rounded-[24px] bg-[var(--contact-shell)] p-5 sm:p-6 lg:p-8"
          style={contactStyles}
        >
          <ContactFormLoader emailConfigured={emailConfigured} />
        </div>
      </div>
    </section>
  );
}
