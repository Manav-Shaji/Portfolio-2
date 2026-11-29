import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from './route';

const {
  createTransportMock,
  sendMailMock,
  closeTransportMock,
  redisConstructorMock,
  slidingWindowMock,
  rateLimitConstructorMock,
  upstashLimitMock,
} = vi.hoisted(() => ({
  createTransportMock: vi.fn(),
  sendMailMock: vi.fn(),
  closeTransportMock: vi.fn(),
  redisConstructorMock: vi.fn(),
  slidingWindowMock: vi.fn(),
  rateLimitConstructorMock: vi.fn(),
  upstashLimitMock: vi.fn(),
}));

vi.mock('nodemailer', () => ({
  default: { createTransport: createTransportMock },
  createTransport: createTransportMock,
}));

vi.mock('@upstash/redis', () => ({
  Redis: redisConstructorMock,
}));

vi.mock('@upstash/ratelimit', () => ({
  Ratelimit: class {
    static slidingWindow(...args: unknown[]) {
      return slidingWindowMock(...args);
    }

    constructor(options: unknown) {
      rateLimitConstructorMock(options);
    }

    limit(identifier: string) {
      return upstashLimitMock(identifier);
    }
  },
}));

const validPayload = {
  name: 'Manav Shaji',
  email: 'visitor@example.com',
  message: 'I would like to discuss a role.',
  company_url: '',
};

function createRequest(payload: unknown, clientIp: string): Request {
  return new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': clientIp,
    },
    body: JSON.stringify(payload),
  });
}

function configureEmailEnvironment(): void {
  vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://redis.example.test');
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'test-redis-token');
  vi.stubEnv('GMAIL_USER', 'sender@gmail.test');
  vi.stubEnv('GMAIL_APP_PASSWORD', 'test-app-password');
  vi.stubEnv('CONTACT_EMAIL', 'recipient@example.test');
}

beforeEach(() => {
  createTransportMock.mockReset().mockReturnValue({
    sendMail: sendMailMock,
    close: closeTransportMock,
  });
  sendMailMock.mockReset().mockResolvedValue({
    messageId: '<test-message@example.test>',
    accepted: ['recipient@example.test'],
    rejected: [],
    response: '250 2.0.0 OK',
  });
  closeTransportMock.mockReset();
  redisConstructorMock.mockReset();
  slidingWindowMock.mockReset().mockReturnValue({ algorithm: 'sliding-window' });
  rateLimitConstructorMock.mockReset();
  upstashLimitMock.mockReset().mockResolvedValue({ success: true });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('POST /api/contact', () => {
  it('rejects invalid submissions without sending email', async () => {
    const response = await POST(
      createRequest({ ...validPayload, email: 'invalid' }, '192.0.2.10'),
    );

    expect(response.status).toBe(400);
    expect(sendMailMock).not.toHaveBeenCalled();
  });

  it('rejects names containing line breaks', async () => {
    const response = await POST(
      createRequest({ ...validPayload, name: '\nManav Shaji' }, '192.0.2.17'),
    );

    expect(response.status).toBe(400);
    expect(sendMailMock).not.toHaveBeenCalled();
  });

  it('rejects request bodies larger than the configured maximum', async () => {
    const response = await POST(
      new Request('http://localhost/api/contact', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-forwarded-for': '192.0.2.23',
        },
        body: JSON.stringify({ message: 'x'.repeat(33_000) }),
      }),
    );

    expect(response.status).toBe(413);
    expect(await response.json()).toEqual({
      error: 'Please check your details and try again.',
    });
    expect(sendMailMock).not.toHaveBeenCalled();
  });

  it('accepts honeypot submissions without delivering or consuming rate limit', async () => {
    configureEmailEnvironment();
    vi.stubEnv('NODE_ENV', 'development');
    const logInfo = vi.spyOn(console, 'info').mockImplementation(() => {});
    const clientIp = '192.0.2.11';

    const response = await POST(
      createRequest({ ...validPayload, company_url: 'filled by a bot' }, clientIp),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ success: true });
    expect(sendMailMock).not.toHaveBeenCalled();
    expect(logInfo).toHaveBeenCalledWith(
      '[CONTACT-SMTP-DIAG] SMTP not attempted: honeypot was filled.',
      {},
    );

    for (let requestNumber = 0; requestNumber < 5; requestNumber += 1) {
      const legitimateResponse = await POST(createRequest(validPayload, clientIp));
      expect(legitimateResponse.status).toBe(200);
    }

    expect(sendMailMock).toHaveBeenCalledTimes(5);
    expect(redisConstructorMock).toHaveBeenCalledWith({
      url: 'https://redis.example.test',
      token: 'test-redis-token',
    });
    expect(slidingWindowMock).toHaveBeenCalledWith(5, '10 m');
    expect(rateLimitConstructorMock).toHaveBeenCalledWith(
      expect.objectContaining({ prefix: 'contact' }),
    );
    expect(upstashLimitMock).toHaveBeenNthCalledWith(1, clientIp);
  });

  it('sends a valid submission through Gmail SMTP with the expected sender and reply-to', async () => {
    configureEmailEnvironment();
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('GMAIL_USER', ' sender@gmail.test ');
    vi.stubEnv('GMAIL_APP_PASSWORD', ' abcd efgh ijkl mnop ');
    sendMailMock.mockResolvedValue({
      messageId: '<message@example.test>',
      accepted: ['recipient@example.test'],
      rejected: [],
      response: '250 2.0.0 OK',
    });
    const logInfo = vi.spyOn(console, 'info').mockImplementation(() => {});

    const response = await POST(createRequest(validPayload, '192.0.2.12'));

    expect(response.status).toBe(200);
    const responseBody = await response.json();
    expect(responseBody).toEqual({ success: true });
    expect(createTransportMock).toHaveBeenCalledWith({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user: 'sender@gmail.test', pass: 'abcdefghijklmnop' },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 10_000,
    });
    expect(sendMailMock).toHaveBeenCalledWith({
      from: 'sender@gmail.test',
      to: 'recipient@example.test',
      replyTo: 'visitor@example.com',
      subject: 'New Portfolio Contact Message',
      text: 'Name: Manav Shaji\nEmail: visitor@example.com\n\nMessage:\nI would like to discuss a role.',
      html: expect.stringContaining('<p><strong>Name:</strong> Manav Shaji</p>'),
    });
    expect(closeTransportMock).toHaveBeenCalledOnce();
    expect(JSON.stringify(responseBody)).not.toContain('configured');
    expect(logInfo).toHaveBeenCalledWith(
      '[CONTACT-SMTP-DIAG] Submitting message to Gmail SMTP.',
      {
        fromMatchesConfiguredGmailUser: true,
        toMatchesConfiguredRecipient: true,
        replyToMatchesSubmittedEmail: true,
      },
    );
    expect(logInfo).toHaveBeenCalledWith('[CONTACT-SMTP-DIAG] Nodemailer result.', {
      messageId: '<message@example.test>',
      acceptedCount: 1,
      configuredRecipientAccepted: true,
      rejectedCount: 0,
      configuredRecipientRejected: false,
      responseCode: '250',
    });
    const diagnosticLogs = JSON.stringify(logInfo.mock.calls);
    expect(diagnosticLogs).not.toContain('sender@gmail.test');
    expect(diagnosticLogs).not.toContain('recipient@example.test');
    expect(diagnosticLogs).not.toContain('visitor@example.com');
    expect(diagnosticLogs).not.toContain('test-app-password');
    expect(diagnosticLogs).not.toContain('I would like to discuss a role.');
  });

  it('does not return success unless SMTP accepts the configured recipient', async () => {
    configureEmailEnvironment();
    sendMailMock.mockResolvedValue({
      messageId: '<message@example.test>',
      accepted: [],
      rejected: [],
      response: '250 2.0.0 OK',
    });

    const response = await POST(createRequest(validPayload, '192.0.2.13'));

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({
      error: 'Could not send your message. Please try again.',
    });
  });

  it('escapes user content in the HTML email while preserving readable text', async () => {
    configureEmailEnvironment();

    const response = await POST(
      createRequest(
        {
          ...validPayload,
          name: 'Manav <Admin> & Co',
          message: '<script>alert("x")</script> & hello',
        },
        '192.0.2.21',
      ),
    );

    expect(response.status).toBe(200);
    const email = sendMailMock.mock.calls[0][0] as {
      html: string;
      text: string;
    };
    expect(email.html).toContain('Manav &lt;Admin&gt; &amp; Co');
    expect(email.html).toContain('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; hello');
    expect(email.html).not.toContain('<script>');
    expect(email.text).toContain('Name: Manav <Admin> & Co');
    expect(email.text).toContain('<script>alert("x")</script> & hello');
  });

  it.each(['GMAIL_USER', 'GMAIL_APP_PASSWORD', 'CONTACT_EMAIL'])(
    'returns 503 when %s is missing',
    async (variable) => {
      configureEmailEnvironment();
      vi.stubEnv(variable, '');

      const response = await POST(
        createRequest(validPayload, `192.0.2.${30 + variable.length}`),
      );

      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({
        error: 'Contact service is not configured.',
      });
      expect(createTransportMock).not.toHaveBeenCalled();
      expect(sendMailMock).not.toHaveBeenCalled();
    },
  );

  it.each(['GMAIL_USER', 'CONTACT_EMAIL'])(
    'returns 503 when %s is not a valid email address',
    async (variable) => {
      configureEmailEnvironment();
      vi.stubEnv(variable, 'invalid');

      const response = await POST(
        createRequest(validPayload, `192.0.2.${40 + variable.length}`),
      );

      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({
        error: 'Contact service is not configured.',
      });
      expect(createTransportMock).not.toHaveBeenCalled();
    },
  );

  it('returns a safe failure and logs only safe fields when Gmail SMTP returns an error', async () => {
    configureEmailEnvironment();
    vi.stubEnv('NODE_ENV', 'development');
    sendMailMock.mockRejectedValue(
      Object.assign(new Error('Sensitive SMTP response'), {
        code: 'EAUTH',
        response: 'Sensitive provider response',
      }),
    );
    const logError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const logInfo = vi.spyOn(console, 'info').mockImplementation(() => {});

    const response = await POST(createRequest(validPayload, '192.0.2.25'));

    expect(response.status).toBe(502);
    const responseBody = await response.json();
    expect(responseBody).toEqual({
      error: 'Could not send your message. Please try again.',
    });
    expect(logError).toHaveBeenCalledWith('Contact email delivery failed:', {
      name: 'Error',
      statusCode: null,
    });
    expect(JSON.stringify(logError.mock.calls)).not.toContain('test-app-password');
    expect(JSON.stringify(logError.mock.calls)).not.toContain('sender@gmail.test');
    expect(JSON.stringify(logError.mock.calls)).not.toContain(validPayload.email);
    expect(JSON.stringify(logError.mock.calls)).not.toContain(validPayload.message);
    expect(JSON.stringify(logError.mock.calls)).not.toContain('Sensitive SMTP response');
    expect(JSON.stringify(logError.mock.calls)).not.toContain('Sensitive provider response');
    expect(closeTransportMock).toHaveBeenCalledOnce();
    expect(logInfo).toHaveBeenCalledWith('[CONTACT-SMTP-DIAG] SMTP submission failed.', {
      outcome: 'error',
      errorName: 'Error',
      statusCode: null,
    });
    expect(JSON.stringify(logInfo.mock.calls)).not.toContain('sender@gmail.test');
    expect(JSON.stringify(logInfo.mock.calls)).not.toContain('visitor@example.com');
    expect(JSON.stringify(logInfo.mock.calls)).not.toContain('Sensitive');
  });

  it.each([
    { name: 'ETIMEDOUT', details: { code: 'ETIMEDOUT' } },
    { name: 'SOCKET_TIMEOUT', details: { timeoutType: 'SOCKET_TIMEOUT' } },
  ])('returns 504 for a Nodemailer $name timeout', async ({ details }) => {
    configureEmailEnvironment();
    sendMailMock.mockRejectedValue(
      Object.assign(new Error('Sensitive SMTP timeout'), details),
    );

    const response = await POST(createRequest(validPayload, '192.0.2.29'));

    expect(response.status).toBe(504);
    expect(await response.json()).toEqual({
      error: 'Could not send your message. Please try again.',
    });
  });

  it('returns a safe failure when Gmail SMTP rejects the recipient', async () => {
    configureEmailEnvironment();
    sendMailMock.mockResolvedValue({
      accepted: [],
      rejected: ['recipient@example.test'],
      response: 'Sensitive SMTP response',
    });

    const response = await POST(createRequest(validPayload, '192.0.2.28'));

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({
      error: 'Could not send your message. Please try again.',
    });
  });

  it('returns 504 and closes the SMTP transport when it times out', async () => {
    configureEmailEnvironment();
    vi.useFakeTimers();
    let requestStarted: () => void = () => {};
    const sendStarted = new Promise<void>((resolve) => {
      requestStarted = resolve;
    });
    sendMailMock.mockImplementation(() => {
      requestStarted();
      return new Promise(() => {});
    });
    const logError = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      const responsePromise = POST(createRequest(validPayload, '192.0.2.26'));
      await sendStarted;
      await vi.advanceTimersByTimeAsync(10_000);
      const response = await responsePromise;

      expect(response.status).toBe(504);
      expect(await response.json()).toEqual({
        error: 'Could not send your message. Please try again.',
      });
      expect(closeTransportMock).toHaveBeenCalledOnce();
      expect(logError).toHaveBeenCalledWith('Contact email delivery failed:', {
        name: 'TimeoutError',
        statusCode: 504,
      });
    } finally {
      vi.useRealTimers();
    }
  });

  it('limits each client to five valid submissions per window', async () => {
    configureEmailEnvironment();
    const clientIp = '203.0.113.20';
    const requestCounts = new Map<string, number>();
    upstashLimitMock.mockImplementation(async (identifier: string) => {
      const requestCount = (requestCounts.get(identifier) ?? 0) + 1;
      requestCounts.set(identifier, requestCount);
      return { success: requestCount <= 5 };
    });

    for (let requestNumber = 0; requestNumber < 5; requestNumber += 1) {
      const forwardedFor = `${clientIp}, 198.51.100.${requestNumber + 1}`;
      const response = await POST(createRequest(validPayload, forwardedFor));
      expect(response.status).toBe(200);
    }

    expect(sendMailMock).toHaveBeenCalledTimes(5);
    expect(upstashLimitMock).toHaveBeenLastCalledWith(clientIp);

    const sixthResponse = await POST(
      createRequest(validPayload, `${clientIp}, 198.51.100.6`),
    );

    expect(sixthResponse.status).toBe(429);
    expect(await sixthResponse.json()).toEqual({
      error: 'Too many messages. Please try again later.',
    });
    expect(sendMailMock).toHaveBeenCalledTimes(5);
  });

  it('uses the trusted Vercel client IP instead of a spoofable forwarding header', async () => {
    configureEmailEnvironment();
    vi.stubEnv('VERCEL', '1');
    const request = new Request('http://localhost/api/contact', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-vercel-forwarded-for': '203.0.113.40, 198.51.100.1',
        'x-forwarded-for': '192.0.2.99',
      },
      body: JSON.stringify(validPayload),
    });

    const response = await POST(request);

    expect(response.status).toBe(200);
    expect(upstashLimitMock).toHaveBeenCalledWith('203.0.113.40');
  });

  it('returns a safe error and logs a rate-limit failure without sending email', async () => {
    configureEmailEnvironment();
    upstashLimitMock.mockRejectedValue(
      Object.assign(new Error('Sensitive Redis response'), { code: 'UPSTASH_ERROR' }),
    );
    const logError = vi.spyOn(console, 'error').mockImplementation(() => {});

    const response = await POST(createRequest(validPayload, '203.0.113.31'));

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      error: 'Could not send your message. Please try again.',
    });
    expect(logError).toHaveBeenCalledWith('Contact rate limit check failed:', {
      name: 'Error',
      statusCode: null,
    });
    expect(sendMailMock).not.toHaveBeenCalled();
  });

  it('logs once and uses the legacy in-memory limiter when Upstash is not configured', async () => {
    configureEmailEnvironment();
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('UPSTASH_REDIS_REST_URL', '');
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '');
    const logWarning = vi.spyOn(console, 'warn').mockImplementation(() => {});

    for (let requestNumber = 0; requestNumber < 5; requestNumber += 1) {
      const response = await POST(new Request('http://localhost/api/contact', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-vercel-forwarded-for': '203.0.113.32',
          'x-forwarded-for': `198.51.100.${requestNumber + 1}`,
        },
        body: JSON.stringify(validPayload),
      }));
      expect(response.status).toBe(200);
    }

    const sixthResponse = await POST(new Request('http://localhost/api/contact', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-vercel-forwarded-for': '203.0.113.32',
        'x-forwarded-for': '198.51.100.99',
      },
      body: JSON.stringify(validPayload),
    }));

    expect(sixthResponse.status).toBe(429);
    expect(sendMailMock).toHaveBeenCalledTimes(5);
    expect(logWarning).toHaveBeenCalledTimes(1);
    expect(upstashLimitMock).not.toHaveBeenCalled();
  });

});
