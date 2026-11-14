'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Send } from 'lucide-react';
import { motion } from 'motion/react';
import { useRef, useState, type FormEvent } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/primitives/button';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { CONTACT_LIMITS, contactSchema } from '@/lib/contact';
import type { ContactFormValues } from '@/lib/contact';

const contactResponseSchema = z.object({
  error: z.string().optional(),
});

type ValidationMessageProps = {
  id: string;
  message: string;
  prefersReducedMotion: boolean;
};

function ValidationMessage({ id, message, prefersReducedMotion }: ValidationMessageProps) {
  return (
    <motion.p
      id={id}
      role="alert"
      initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: 'easeOut' }}
      className="mt-2 text-sm text-red-300"
    >
      {message}
    </motion.p>
  );
}

export function ContactForm() {
  const [submissionState, setSubmissionState] = useState<'idle' | 'success' | 'error'>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const submissionInProgress = useRef(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', message: '', company_url: '' },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setSubmissionState('idle');
    setFeedbackMessage('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        const result: unknown = await response.json();
        const parsed = contactResponseSchema.safeParse(result);
        const message =
          parsed.success && parsed.data.error
            ? parsed.data.error
            : 'Could not send your message. Please try again.';
        setSubmissionState('error');
        setFeedbackMessage(message);
        toast.error(message);
        return;
      }

      const message = 'Message sent — I will get back to you soon.';
      setSubmissionState('success');
      setFeedbackMessage(message);
      toast.success(message);
      form.reset();
    } catch (error) {
      console.error(
        'Contact message submission failed:',
        error instanceof Error ? error.name : typeof error,
      );
      const message = 'Could not send your message. Please try again.';
      setSubmissionState('error');
      setFeedbackMessage(message);
      toast.error(message);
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
    <form
      onSubmit={handleFormSubmit}
      onChange={() => {
        if (submissionState !== 'idle') {
          setSubmissionState('idle');
          setFeedbackMessage('');
        }
      }}
      className="premium-border premium-card relative rounded-[28px] border border-[var(--border)] bg-[rgba(255,255,255,0.02)] p-6"
    >
      <input
        {...form.register('company_url')}
        name="company_url"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[10000px] h-px w-px overflow-hidden"
      />
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-2 block text-sm text-[var(--text-muted)]">
            Your name
          </label>
          <input
            id="name"
            {...form.register('name')}
            maxLength={CONTACT_LIMITS.name.max}
            autoComplete="name"
            aria-required="true"
            aria-invalid={Boolean(form.formState.errors.name)}
            aria-describedby={form.formState.errors.name ? 'name-error' : undefined}
            className="w-full rounded-2xl border border-[var(--border)] bg-[rgba(5,5,5,0.72)] px-4 py-3 text-[var(--text)] transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40"
            placeholder="Your name"
          />
          {form.formState.errors.name && (
            <ValidationMessage
              id="name-error"
              message={form.formState.errors.name.message ?? ''}
              prefersReducedMotion={prefersReducedMotion}
            />
          )}
        </div>

        <div>
          <label htmlFor="email" className="mb-2 block text-sm text-[var(--text-muted)]">
            Email address
          </label>
          <input
            id="email"
            type="email"
            {...form.register('email')}
            maxLength={CONTACT_LIMITS.email.max}
            autoComplete="email"
            aria-required="true"
            aria-invalid={Boolean(form.formState.errors.email)}
            aria-describedby={form.formState.errors.email ? 'email-error' : undefined}
            className="w-full rounded-2xl border border-[var(--border)] bg-[rgba(5,5,5,0.72)] px-4 py-3 text-[var(--text)] transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40"
            placeholder="you@example.com"
          />
          {form.formState.errors.email && (
            <ValidationMessage
              id="email-error"
              message={form.formState.errors.email.message ?? ''}
              prefersReducedMotion={prefersReducedMotion}
            />
          )}
        </div>

        <div className="md:col-span-2">
          <label htmlFor="message" className="mb-2 block text-sm text-[var(--text-muted)]">
            Message
          </label>
          <textarea
            id="message"
            rows={5}
            {...form.register('message')}
            maxLength={CONTACT_LIMITS.message.max}
            aria-required="true"
            aria-invalid={Boolean(form.formState.errors.message)}
            aria-describedby={form.formState.errors.message ? 'message-error' : undefined}
            className="w-full rounded-2xl border border-[var(--border)] bg-[rgba(5,5,5,0.72)] px-4 py-3 text-[var(--text)] transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40"
            placeholder="Share a little about the role, product, or problem."
          />
          {form.formState.errors.message && (
            <ValidationMessage
              id="message-error"
              message={form.formState.errors.message.message ?? ''}
              prefersReducedMotion={prefersReducedMotion}
            />
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={form.formState.isSubmitting || submissionState === 'success'}
          className="mint-cta premium-border min-h-11 justify-self-start rounded-full bg-[var(--accent)] px-5 py-3 text-sm text-[#050505] transition-colors hover:bg-[var(--accent-hover)] hover:brightness-110 hover:shadow-[0_0_20px_rgba(126,240,192,0.2)] disabled:cursor-not-allowed disabled:opacity-70 md:col-span-2"
        >
          {form.formState.isSubmitting
            ? 'Sending message…'
            : submissionState === 'success'
              ? 'Message sent'
              : submissionState === 'error'
                ? 'Try again'
                : 'Send message'}
          <Send aria-hidden="true" className="h-4 w-4" />
        </Button>

        <p
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className={`min-h-6 text-sm ${
            submissionState === 'error' ? 'text-red-300' : 'text-[var(--text-muted)]'
          } md:col-span-2`}
        >
          {form.formState.isSubmitting ? 'Sending your message…' : feedbackMessage}
        </p>
      </div>
    </form>
  );
}
