'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { motion } from 'motion/react';
import { useForm } from 'react-hook-form';
import { ArrowDownToLine } from 'lucide-react';
import { z } from 'zod';
import { Button } from '@/components/primitives/button';
import { site } from '@/data/site';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { CONTACT_LIMITS, contactSchema } from '@/lib/contact';
import type { ContactFormValues } from '@/lib/contact';
import { ContactInfoCard } from './ContactInfoCard';

const contactResponseSchema = z.object({
  error: z
    .enum([
      'Please check your details and try again.',
      'Too many messages. Please try again later.',
      'Could not send your message. Please try again.',
      'Contact service is not configured.',
    ])
    .optional(),
});

type ValidationMessageProps = {
  id: string;
  message: string;
};

type ContactFormProps = {
  emailConfigured: boolean;
};

function ValidationMessage({ id, message }: ValidationMessageProps) {
  return (
    <p
      id={id}
      role="alert"
      className="mt-2 text-sm text-red-700"
    >
      {message}
    </p>
  );
}

function copyWithFallback(value: string): boolean {
  const textArea = document.createElement('textarea');
  textArea.value = value;
  textArea.setAttribute('readonly', '');
  textArea.setAttribute('aria-hidden', 'true');
  textArea.tabIndex = -1;
  textArea.style.position = 'fixed';
  textArea.style.left = '-9999px';
  document.body.append(textArea);
  textArea.select();

  try {
    return document.execCommand('copy');
  } finally {
    textArea.remove();
  }
}

export function ContactForm({ emailConfigured }: ContactFormProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const transitionDuration = prefersReducedMotion ? 0 : 0.4;
  const [submissionState, setSubmissionState] = useState<'idle' | 'success' | 'error'>('idle');
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [serverErrorMessage, setServerErrorMessage] = useState('');
  const [copyMessage, setCopyMessage] = useState('');
  const submissionInProgress = useRef(false);
  const successButtonRef = useRef<HTMLButtonElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const copyTimer = useRef<number | null>(null);
  const focusAfterRender = useRef<'success' | 'form' | null>(null);
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', message: '', company_url: '' },
  });
  const nameField = form.register('name');
  const messageField = form.register('message');
  const successMessage = `Sent. I'll reply to ${submittedEmail} within 2 days.`;
  const sendErrorMessage = `Couldn't send. Try again, or email me at ${site.email}.`;
  const formStatusMessage = form.formState.isSubmitting
    ? 'Sending message…'
    : submissionState === 'success'
      ? successMessage
      : submissionState === 'error'
        ? sendErrorMessage
        : '';
  const statusMessage = [formStatusMessage, serverErrorMessage, copyMessage]
    .filter(Boolean)
    .join(' ');

  useEffect(() => {
    if (focusAfterRender.current === 'success' && submissionState === 'success') {
      successButtonRef.current?.focus();
    } else if (focusAfterRender.current === 'form' && submissionState === 'idle') {
      nameInputRef.current?.focus();
    } else {
      return;
    }

    focusAfterRender.current = null;
  }, [submissionState]);

  useEffect(
    () => () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  const handleMessageChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    void messageField.onChange(event);
    event.currentTarget.style.height = 'auto';
    event.currentTarget.style.height = `${event.currentTarget.scrollHeight}px`;
  };

  const handleCopyEmail = async () => {
    if (copyTimer.current !== null) {
      window.clearTimeout(copyTimer.current);
      copyTimer.current = null;
    }

    let copied = false;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(site.email);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        copied = copyWithFallback(site.email);
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      setCopyMessage('Could not copy email. Select the address and copy it.');
      return;
    }

    setCopyMessage('Copied');
    copyTimer.current = window.setTimeout(() => {
      setCopyMessage('');
      copyTimer.current = null;
    }, 2000);
  };

  const onSubmit = async (values: ContactFormValues) => {
    if (values.company_url?.trim()) return;

    setSubmissionState('idle');
    setServerErrorMessage('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        const result: unknown = await response.json();
        const parsed = contactResponseSchema.safeParse(result);
        const message = parsed.success ? parsed.data.error ?? '' : '';
        setServerErrorMessage(
          message === 'Could not send your message. Please try again.' ? '' : message,
        );
        setSubmissionState('error');
        return;
      }

      setSubmittedEmail(values.email);
      setServerErrorMessage('');
      focusAfterRender.current = 'success';
      setSubmissionState('success');
      form.reset();
    } catch (error) {
      console.error(
        'Contact message submission failed:',
        error instanceof Error ? error.name : typeof error,
      );
      setSubmissionState('error');
    }
  };

  const handleFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    if (submissionInProgress.current) {
      event.preventDefault();
      return;
    }

    submissionInProgress.current = true;
    try {
      await form.handleSubmit(onSubmit)(event);
    } finally {
      submissionInProgress.current = false;
    }
  };

  return (
    <>
      {!emailConfigured ? (
        <div className="mt-8 grid min-h-[350px] grid-cols-1 overflow-hidden rounded-xl bg-[var(--contact-paper)] text-[var(--contact-paper-ink)] md:grid-cols-2">
          <div className="min-w-0 border-b border-[var(--contact-paper-line)] p-5 sm:p-6 md:border-b-0 md:border-r">
            <ContactInfoCard />
          </div>
          <a
            href={`mailto:${site.email}`}
            className="flex min-h-[100px] items-center justify-center p-5 text-base font-medium underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--contact-mint)] md:min-h-0"
          >
            Send an email directly
          </a>
        </div>
      ) : submissionState === 'success' ? (
        <div className="mt-10 space-y-3">
          <p className="text-base text-[var(--contact-shell-text)]">{successMessage}</p>
          <button
            ref={successButtonRef}
            type="button"
            onClick={() => {
              form.reset();
              setSubmittedEmail('');
              focusAfterRender.current = 'form';
              setSubmissionState('idle');
            }}
            className="inline-flex min-h-11 cursor-pointer items-center underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--contact-mint)]"
          >
            Send another
          </button>
        </div>
      ) : (
        <form
          id="contact-form"
          aria-label="Contact form"
          onSubmit={handleFormSubmit}
          onChange={() => {
            if (submissionState !== 'idle') {
              setSubmissionState('idle');
              setServerErrorMessage('');
            }
          }}
          className="w-full"
        >
          <input
            {...form.register('company_url')}
            name="company_url"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            readOnly
            aria-hidden="true"
            className="absolute -left-[10000px] h-px w-px overflow-hidden"
          />
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: transitionDuration, ease: 'easeOut' }}
            className="mt-8 grid min-h-[350px] grid-cols-1 overflow-hidden rounded-xl bg-[var(--contact-paper)] text-[var(--contact-paper-ink)] md:grid-cols-2"
          >
            <div className="min-w-0 border-b border-[var(--contact-paper-line)] p-5 sm:p-6 md:border-b-0 md:border-r">
              <ContactInfoCard />

              <fieldset className="mt-5 min-w-0">
                <legend className="text-sm font-medium text-[var(--contact-paper-muted)]">
                  From
                </legend>
                <div className="mt-3 space-y-3">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-1.5 block text-sm font-medium text-[var(--contact-paper-ink)]"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      {...nameField}
                      ref={(element) => {
                        nameField.ref(element);
                        nameInputRef.current = element;
                      }}
                      maxLength={CONTACT_LIMITS.name.max}
                      autoComplete="name"
                      aria-required="true"
                      aria-invalid={Boolean(form.formState.errors.name)}
                      aria-describedby={form.formState.errors.name ? 'name-error' : undefined}
                      className="min-h-12 w-full rounded-[10px] border border-[var(--contact-input-border)] bg-[var(--contact-input-bg)] px-4 text-base text-[var(--contact-input-text)] placeholder:text-[var(--contact-input-placeholder)] transition-colors duration-150 aria-invalid:border-red-700 focus-visible:border-[var(--contact-mint)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--contact-mint)] motion-reduce:transition-none"
                      placeholder="Your name"
                    />
                    {form.formState.errors.name && (
                      <ValidationMessage
                        id="name-error"
                        message={form.formState.errors.name.message ?? ''}
                      />
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-1.5 block text-sm font-medium text-[var(--contact-paper-ink)]"
                    >
                      Email address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      {...form.register('email')}
                      maxLength={CONTACT_LIMITS.email.max}
                      autoComplete="email"
                      aria-required="true"
                      aria-invalid={Boolean(form.formState.errors.email)}
                      aria-describedby={form.formState.errors.email ? 'email-error' : undefined}
                      className="min-h-12 w-full rounded-[10px] border border-[var(--contact-input-border)] bg-[var(--contact-input-bg)] px-4 text-base text-[var(--contact-input-text)] placeholder:text-[var(--contact-input-placeholder)] transition-colors duration-150 aria-invalid:border-red-700 focus-visible:border-[var(--contact-mint)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--contact-mint)] motion-reduce:transition-none"
                      placeholder="you@company.com"
                    />
                    {form.formState.errors.email && (
                      <ValidationMessage
                        id="email-error"
                        message={form.formState.errors.email.message ?? ''}
                      />
                    )}
                  </div>
                </div>
              </fieldset>
            </div>

            <div className="flex min-w-0 flex-col p-5 sm:p-6">
              <label
                htmlFor="contact-message"
                className="text-sm font-medium text-[var(--contact-paper-muted)]"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows={7}
                {...messageField}
                onChange={handleMessageChange}
                maxLength={CONTACT_LIMITS.message.max}
                aria-required="true"
                aria-invalid={Boolean(form.formState.errors.message)}
                aria-describedby={form.formState.errors.message ? 'message-error' : undefined}
                className="mt-3 min-h-[240px] w-full flex-1 resize-none border-0 bg-transparent px-0 py-1 text-base leading-[42px] text-[var(--contact-paper-ink)] placeholder:text-[var(--contact-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--contact-mint)] md:min-h-[260px] motion-reduce:transition-none"
                placeholder="Write your message..."
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(to bottom, transparent 0, transparent 40px, var(--contact-paper-rule) 40px, var(--contact-paper-rule) 41px)',
                  backgroundSize: '100% 42px',
                }}
              />
              {form.formState.errors.message && (
                <ValidationMessage
                  id="message-error"
                  message={form.formState.errors.message.message ?? ''}
                />
              )}
            </div>
          </motion.div>

          {form.formState.isSubmitting && (
            <p aria-hidden="true" className="mt-2 text-sm text-[var(--contact-shell-muted)]">
              Sending message…
            </p>
          )}

          {submissionState === 'error' && (
            <p className="mt-4 text-sm text-[var(--contact-error)]">
              Couldn&apos;t send. Try again, or email me at{' '}
              <a
                href={`mailto:${site.email}`}
                className="min-h-11 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--contact-mint)]"
              >
                {site.email}
              </a>
              .
            </p>
          )}
        </form>
      )}

      <footer className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--contact-shell-muted)]">
        {emailConfigured && submissionState !== 'success' && (
          <Button
            type="submit"
            form="contact-form"
            disabled={form.formState.isSubmitting}
            className="h-14 min-h-14 shrink-0 rounded-2xl bg-[var(--contact-mint)] px-9 text-base font-medium text-[var(--contact-ink)] transition-colors hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--contact-mint)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--contact-shell)] motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-60"
          >
            {form.formState.isSubmitting ? 'Sending message…' : 'Send message'}
          </Button>
        )}

        <div className="flex min-h-11 max-w-full flex-wrap items-center gap-x-2">
          <a
            href={`mailto:${site.email}`}
            className="inline-flex min-h-11 min-w-0 max-w-full items-center break-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--contact-mint)]"
          >
            {site.email}
          </a>
          <button
            type="button"
            aria-label="Copy email address"
            data-copied={copyMessage === 'Copied'}
            onClick={handleCopyEmail}
            className="inline-flex min-h-11 cursor-pointer items-center px-1 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--contact-mint)]"
          >
            {copyMessage === 'Copied' ? 'Copied' : 'Copy'}
          </button>
        </div>

        <span aria-hidden="true" className="hidden sm:inline">
          ·
        </span>
        <span>Replies within 2 days</span>
        {site.resumeUrl !== null && (
          <>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <a
              href={site.resumeUrl}
              download
              className="inline-flex min-h-11 items-center gap-1 underline underline-offset-4 hover:text-[var(--contact-shell-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--contact-mint)]"
            >
              Resume (PDF)
              <ArrowDownToLine aria-hidden="true" size={16} />
            </a>
          </>
        )}
      </footer>

      {serverErrorMessage && (
        <p className="mt-2 text-sm text-[var(--contact-error)]">{serverErrorMessage}</p>
      )}

      {copyMessage !== '' && copyMessage !== 'Copied' && (
        <p className="mt-2 text-sm text-[var(--contact-error)]">{copyMessage}</p>
      )}

      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {statusMessage}
      </p>
    </>
  );
}
