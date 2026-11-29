import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { site } from '@/data/site';
import { Contact } from '@/components/sections/Contact';
import { ContactForm } from '@/components/sections/ContactForm';
import { ContactFormLoader } from '@/components/sections/ContactFormLoader';

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('GMAIL_USER', 'sender@example.test');
  vi.stubEnv('GMAIL_APP_PASSWORD', 'test-app-password');
  vi.stubEnv('CONTACT_EMAIL', 'recipient@example.test');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function getContactForm(): HTMLFormElement {
  const form = screen.getByLabelText('Name').closest('form');
  if (!(form instanceof HTMLFormElement)) {
    throw new Error('Expected the Name field to be inside the contact form.');
  }
  return form;
}

function renderContact() {
  class ImmediateIntersectionObserver implements IntersectionObserver {
    readonly root: Element | Document | null;
    readonly rootMargin: string;
    readonly thresholds: ReadonlyArray<number>;

    constructor(
      private readonly callback: IntersectionObserverCallback,
      options?: IntersectionObserverInit,
    ) {
      this.root = options?.root ?? null;
      this.rootMargin = options?.rootMargin ?? '0px';
      const threshold = options?.threshold ?? 0;
      this.thresholds = Array.isArray(threshold) ? threshold : [threshold];
    }

    observe(target: Element) {
      const rect = target.getBoundingClientRect();
      this.callback(
        [
          {
            boundingClientRect: rect,
            intersectionRatio: 1,
            intersectionRect: rect,
            isIntersecting: true,
            rootBounds: null,
            target,
            time: performance.now(),
          },
        ],
        this,
      );
    }

    disconnect() {}

    unobserve() {}

    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  }

  vi.stubGlobal('IntersectionObserver', ImmediateIntersectionObserver);
  return render(<Contact />);
}

describe('Contact', () => {
  it('renders the letter-inspired contact form with accessible fields and footer links', async () => {
    renderContact();

    const heading = screen.getByRole('heading', { name: 'Contact' });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveTextContent('04 — Contact');
    await screen.findByRole('form', { name: 'Contact form' });
    expect(screen.getByRole('heading', { name: 'Manav Shaji' })).toBeInTheDocument();
    expect(screen.getByText('Full-Stack Developer')).toBeInTheDocument();
    expect(screen.getByText('Kerala, India')).toBeInTheDocument();
    expect(screen.getByText('To', { exact: true })).toBeInTheDocument();
    expect(screen.getByText('From', { exact: true })).toBeInTheDocument();
    expect(screen.getByText('Message', { exact: true })).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toHaveAttribute('placeholder', 'Your name');
    expect(screen.getByLabelText('Email address')).toHaveAttribute(
      'placeholder',
      'you@company.com',
    );
    expect(screen.getByLabelText('Message')).toHaveAttribute(
      'placeholder',
      'Write your message...',
    );
    expect(screen.getByRole('button', { name: 'Send message' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy email address' })).toBeInTheDocument();
    expect(screen.getByText('Copy')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: site.email })).toHaveAttribute(
      'href',
      `mailto:${site.email}`,
    );
    expect(screen.getByText('Replies within 2 days')).toBeInTheDocument();
    expect(site.resumeUrl).toBe('/Resume.pdf');
    if (site.resumeUrl !== null) {
      const resumeLink = screen.getByRole('link', { name: 'Resume (PDF)' });
      expect(resumeLink).toHaveAttribute('href', site.resumeUrl);
      expect(resumeLink).toHaveAttribute('download');
    } else {
      expect(screen.queryByRole('link', { name: 'Resume (PDF)' })).not.toBeInTheDocument();
    }

    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
    expect(screen.getAllByRole('status').every((status) => status.textContent === '')).toBe(true);
  });

  it('offers direct email when SMTP is not configured', async () => {
    vi.stubEnv('GMAIL_APP_PASSWORD', '');

    renderContact();

    expect(screen.queryByLabelText('Name')).not.toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Send an email directly' })).toHaveAttribute(
      'href',
      `mailto:${site.email}`,
    );
  });

  it('updates the Kerala clock every minute', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));

    try {
      renderContact();
      const date = screen.getByText('01 Jan', { exact: true });

      expect(date).toBeInTheDocument();
      expect(screen.getByText('5:30 AM', { exact: true })).toBeInTheDocument();

      act(() => vi.advanceTimersByTime(60_000));

      expect(screen.getByText('5:31 AM', { exact: true })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('copies the email, announces success, and resets the fill after two seconds', async () => {
    const clipboard = { writeText: vi.fn().mockResolvedValue(undefined) };
    const originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: clipboard,
    });

    try {
      vi.useFakeTimers();
      renderContact();
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: 'Copy email address' }));
        await Promise.resolve();
      });

      expect(clipboard.writeText).toHaveBeenCalledWith(site.email);
      const copyButton = screen.getByRole('button', { name: 'Copy email address' });
      expect(copyButton).toHaveTextContent('Copied');
      expect(copyButton).toHaveAttribute('data-copied', 'true');

      act(() => vi.advanceTimersByTime(2000));

      expect(copyButton).toHaveTextContent('Copy');
      expect(copyButton).toHaveAttribute('data-copied', 'false');
    } finally {
      vi.useRealTimers();
      if (originalClipboard) {
        Object.defineProperty(navigator, 'clipboard', originalClipboard);
      } else {
        Reflect.deleteProperty(navigator, 'clipboard');
      }
    }
  });

  it('posts the entered message and replaces the form on success', async () => {
    const fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: true }), { status: 200 }),
    );
    vi.stubGlobal('fetch', fetch);
    render(<ContactForm emailConfigured={true} />);
    const form = within(getContactForm());

    fireEvent.change(form.getByLabelText('Name'), { target: { value: 'Manav Shaji' } });
    fireEvent.change(form.getByLabelText('Email address'), {
      target: { value: 'manav@example.com' },
    });
    fireEvent.change(form.getByLabelText('Message'), {
      target: { value: 'I would like to discuss a role.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        '/api/contact',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            name: 'Manav Shaji',
            email: 'manav@example.com',
            message: 'I would like to discuss a role.',
            company_url: '',
          }),
        }),
      );
      expect(
        screen.getByText("Sent. I'll reply to manav@example.com within 2 days.", {
          selector: 'p:not(.sr-only)',
        }),
      ).toBeInTheDocument();
      expect(screen.queryByLabelText('Name')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Send another' })).toHaveFocus();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Send another' }));
    expect(screen.getByLabelText('Name')).toHaveValue('');
    expect(screen.getByLabelText('Name')).toHaveFocus();
  });

  it('grows the message field to fit its content', () => {
    render(<ContactForm emailConfigured={true} />);
    const message = screen.getByLabelText('Message');
    Object.defineProperty(message, 'scrollHeight', { configurable: true, value: 276 });

    fireEvent.change(message, { target: { value: 'A longer message.' } });

    expect(message).toHaveStyle({ height: '276px' });
  });

  it('keeps the registered honeypot empty and read-only to prevent autofill', () => {
    render(<ContactForm emailConfigured={true} />);
    const formElement = getContactForm();
    const honeypot = formElement?.elements.namedItem('company_url');

    expect(honeypot).toHaveProperty('value', '');
    expect(honeypot).toHaveProperty('readOnly', true);
    expect(honeypot).toHaveAttribute('autoComplete', 'off');
    expect(honeypot).toHaveAttribute('tabindex', '-1');
    expect(honeypot).toHaveAttribute('aria-hidden', 'true');
  });

  it('silently prevents submission when the honeypot is filled', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    render(<ContactForm emailConfigured={true} />);
    const formElement = getContactForm();
    const form = within(formElement);

    fireEvent.change(form.getByLabelText('Name'), { target: { value: 'Manav Shaji' } });
    fireEvent.change(form.getByLabelText('Email address'), {
      target: { value: 'manav@example.com' },
    });
    fireEvent.change(form.getByLabelText('Message'), {
      target: { value: 'I would like to discuss a role.' },
    });
    const honeypot = formElement.querySelector<HTMLInputElement>('input[name="company_url"]');
    if (!honeypot) throw new Error('Expected the honeypot input to be rendered.');
    fireEvent.change(honeypot, {
      target: { value: 'spam' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => {
      expect(fetch).not.toHaveBeenCalled();
      expect(screen.getByRole('status')).toBeEmptyDOMElement();
    });
  });

  it('shows the specific failure message and keeps entered values when delivery fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: 'Internal SMTP detail' }), { status: 502 }),
      ),
    );
    render(<ContactForm emailConfigured={true} />);
    const form = within(getContactForm());

    fireEvent.change(form.getByLabelText('Name'), { target: { value: 'Manav Shaji' } });
    fireEvent.change(form.getByLabelText('Email address'), {
      target: { value: 'manav@example.com' },
    });
    fireEvent.change(form.getByLabelText('Message'), {
      target: { value: 'I would like to discuss a role.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(
        `Couldn't send. Try again, or email me at ${site.email}.`,
      );
      expect(
        screen.getAllByRole('link', { name: site.email }).some(
          (link) => link.getAttribute('href') === `mailto:${site.email}`,
        ),
      ).toBe(true);
    });
    expect(form.getByLabelText('Name')).toHaveValue('Manav Shaji');
    expect(form.getByLabelText('Email address')).toHaveValue('manav@example.com');
    expect(form.getByLabelText('Message')).toHaveValue('I would like to discuss a role.');
    expect(screen.queryByText('Internal SMTP detail')).not.toBeInTheDocument();
  });

  it('shows safe API feedback alongside the generic error when rate limited', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: 'Too many messages. Please try again later.' }), {
          status: 429,
        }),
      ),
    );
    render(<ContactForm emailConfigured={true} />);
    const form = within(getContactForm());

    fireEvent.change(form.getByLabelText('Name'), { target: { value: 'Manav Shaji' } });
    fireEvent.change(form.getByLabelText('Email address'), {
      target: { value: 'manav@example.com' },
    });
    fireEvent.change(form.getByLabelText('Message'), {
      target: { value: 'I would like to discuss a role.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(
        `Couldn't send. Try again, or email me at ${site.email}.`,
      );
      expect(screen.getByText('Too many messages. Please try again later.')).toBeVisible();
    });
    expect(form.getByLabelText('Name')).toHaveValue('Manav Shaji');
  });

  it('associates validation errors with fields and exposes their limits', async () => {
    render(<ContactForm emailConfigured={true} />);

    const name = screen.getByLabelText('Name');
    const email = screen.getByLabelText('Email address');
    const message = screen.getByLabelText('Message');

    expect(name).toHaveAttribute('maxLength', '100');
    expect(email).toHaveAttribute('maxLength', '254');
    expect(message).toHaveAttribute('maxLength', '5000');
    expect(name).toHaveAttribute('autoComplete', 'name');
    expect(email).toHaveAttribute('autoComplete', 'email');
    expect(name).toHaveAttribute('aria-required', 'true');
    expect(email).toHaveAttribute('aria-required', 'true');
    expect(message).toHaveAttribute('aria-required', 'true');
    expect(name).not.toHaveAttribute('aria-describedby');
    expect(email).not.toHaveAttribute('aria-describedby');
    expect(message).not.toHaveAttribute('aria-describedby');

    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => {
      expect(name).toHaveAttribute('aria-invalid', 'true');
      expect(name).toHaveAttribute('aria-describedby', 'name-error');
      expect(screen.getByText('Enter your name')).toHaveAttribute('id', 'name-error');
      expect(email).toHaveAttribute('aria-invalid', 'true');
      expect(email).toHaveAttribute('aria-describedby', 'email-error');
      expect(screen.getByText('Enter a valid email address')).toHaveAttribute('id', 'email-error');
      expect(message).toHaveAttribute('aria-invalid', 'true');
      expect(message).toHaveAttribute('aria-describedby', 'message-error');
      expect(
        screen.getByText('Add a few details about the role or project'),
      ).toHaveAttribute('id', 'message-error');
      expect(screen.getByText('Enter your name')).toHaveClass(
        'text-red-700',
      );
      expect(screen.getAllByRole('alert')).toHaveLength(3);
    });
  });

  describe('ContactFormLoader', () => {
    it('loads the form when its placeholder approaches the viewport', async () => {
      let formObserver: TestIntersectionObserver | undefined;

      class TestIntersectionObserver implements IntersectionObserver {
        readonly root: Element | Document | null = null;
        readonly rootMargin: string;
        readonly thresholds: ReadonlyArray<number> = [];

        constructor(
          private readonly callback: IntersectionObserverCallback,
          options?: IntersectionObserverInit,
        ) {
          this.rootMargin = options?.rootMargin ?? '0px';
          if (this.rootMargin === '600px 0px') formObserver = this;
        }

        observe() {}
        unobserve() {}
        disconnect() {}
        takeRecords(): IntersectionObserverEntry[] {
          return [];
        }

        trigger(target: Element) {
          this.callback(
            [
              {
                boundingClientRect: new DOMRectReadOnly(),
                intersectionRatio: 1,
                intersectionRect: new DOMRectReadOnly(),
                isIntersecting: true,
                rootBounds: null,
                target,
                time: performance.now(),
              },
            ],
            this,
          );
        }
      }

      vi.stubGlobal('IntersectionObserver', TestIntersectionObserver);
      const { container } = render(<ContactFormLoader emailConfigured={true} />);

      expect(screen.queryByRole('button', { name: 'Send message' })).not.toBeInTheDocument();
      expect(container.firstElementChild?.firstElementChild).toHaveAttribute(
        'aria-hidden',
        'true',
      );

      act(() => formObserver?.trigger(container.firstElementChild!));

      expect(await screen.findByRole('button', { name: 'Send message' })).toBeVisible();
    });

    it('loads the form immediately when IntersectionObserver is unavailable', async () => {
      vi.stubGlobal('IntersectionObserver', undefined);

      render(<ContactFormLoader emailConfigured={true} />);

      expect(await screen.findByRole('button', { name: 'Send message' })).toBeVisible();
    });
  });

  it('disables the submit button while the contact request is pending', async () => {
    let resolveResponse: ((response: Response) => void) | undefined;
    const responsePromise = new Promise<Response>((resolve) => {
      resolveResponse = resolve;
    });
    const fetch = vi.fn(() => responsePromise);
    vi.stubGlobal('fetch', fetch);
    render(<ContactForm emailConfigured={true} />);
    const form = within(getContactForm());

    fireEvent.change(form.getByLabelText('Name'), { target: { value: 'Manav Shaji' } });
    fireEvent.change(form.getByLabelText('Email address'), {
      target: { value: 'manav@example.com' },
    });
    fireEvent.change(form.getByLabelText('Message'), {
      target: { value: 'I would like to discuss a role.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    const pendingButton = await screen.findByRole('button', { name: 'Sending message…' });
    expect(pendingButton).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('Sending message…');
    fireEvent.click(pendingButton);
    fireEvent.submit(getContactForm());
    fireEvent.submit(getContactForm());
    expect(fetch).toHaveBeenCalledTimes(1);
    resolveResponse?.(new Response(JSON.stringify({ success: true }), { status: 200 }));
    await waitFor(() => {
      expect(
        screen.getByText("Sent. I'll reply to manav@example.com within 2 days.", {
          selector: 'p:not(.sr-only)',
        }),
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Send another' })).toBeInTheDocument();
    });
  });
});
