import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import nodemailer from 'nodemailer';
import { z } from 'zod';
import { contactSchema } from '@/lib/contact';

export const runtime = 'nodejs';

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_WINDOW = '10 m';
const RATE_LIMIT_CLEANUP_INTERVAL_MS = 60 * 1000;
const RATE_LIMIT_MAX_CLIENTS = 10_000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const MAX_REQUEST_BODY_BYTES = 32 * 1024;
const EMAIL_TIMEOUT_MS = 10_000;
const configuredEmailSchema = z.string().email();
const emailTimeout = Symbol('email-timeout');

const requestTimestampsByClient = new Map<string, number[]>();
let lastRateLimitCleanupAt = 0;
let upstashRateLimiter: Ratelimit | null = null;
let configuredUpstashUrl: string | undefined;
let configuredUpstashToken: string | undefined;
let missingUpstashWarningLogged = false;

function jsonResponse(body: object, status = 200): Response {
  return Response.json(body, { status });
}

function escapeHtml(value: string): string {
  const escapedCharacters: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
  };

  return value.replace(/[&<>"']/g, (character) => escapedCharacters[character] ?? character);
}

function logContactSmtpDiagnostic(
  event: string,
  details: Record<string, string | number | boolean | null> = {},
): void {
  if (process.env.NODE_ENV === 'development') {
    console.info(`[CONTACT-SMTP-DIAG] ${event}`, details);
  }
}

function getClientKey(request: Request): string {
  const forwardedIp =
    process.env.VERCEL === '1'
      ? request.headers.get('x-vercel-forwarded-for')
      : process.env.NODE_ENV !== 'production'
        ? request.headers.get('x-forwarded-for')
        : null;

  return forwardedIp?.split(',')[0]?.trim() || 'unknown';
}

async function parseRequestBody(
  request: Request,
): Promise<
  { kind: 'valid'; body: unknown } | { kind: 'invalid' } | { kind: 'too-large' }
> {
  const contentLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BODY_BYTES) {
    return { kind: 'too-large' };
  }

  const reader = request.body?.getReader();
  if (!reader) return { kind: 'invalid' };

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      totalBytes += value.byteLength;
      if (totalBytes > MAX_REQUEST_BODY_BYTES) {
        await reader.cancel();
        return { kind: 'too-large' };
      }

      chunks.push(value);
    }

    const bodyBytes = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      bodyBytes.set(chunk, offset);
      offset += chunk.byteLength;
    }

    const bodyText = new TextDecoder('utf-8', { fatal: true }).decode(bodyBytes);
    return { kind: 'valid', body: JSON.parse(bodyText) as unknown };
  } catch {
    return { kind: 'invalid' };
  } finally {
    reader.releaseLock();
  }
}

function isRateLimitedInMemory(request: Request, now = Date.now()): boolean {
  if (now - lastRateLimitCleanupAt >= RATE_LIMIT_CLEANUP_INTERVAL_MS) {
    for (const [clientKey, timestamps] of requestTimestampsByClient) {
      const activeTimestamps = timestamps.filter(
        (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS,
      );
      if (activeTimestamps.length === 0) {
        requestTimestampsByClient.delete(clientKey);
      } else {
        requestTimestampsByClient.set(clientKey, activeTimestamps);
      }
    }
    lastRateLimitCleanupAt = now;
  }

  const clientKey = getClientKey(request);
  const recentTimestamps = (requestTimestampsByClient.get(clientKey) ?? []).filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS,
  );
  if (recentTimestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    requestTimestampsByClient.set(clientKey, recentTimestamps);
    return true;
  }

  if (
    !requestTimestampsByClient.has(clientKey) &&
    requestTimestampsByClient.size >= RATE_LIMIT_MAX_CLIENTS
  ) {
    return true;
  }

  requestTimestampsByClient.set(clientKey, [...recentTimestamps, now]);
  return false;
}

function getUpstashRateLimiter(): Ratelimit | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (!url || !token) {
    if (!missingUpstashWarningLogged) {
      console.warn('Upstash rate limiting is not configured; using the in-memory limiter.');
      missingUpstashWarningLogged = true;
    }

    return null;
  }

  if (
    upstashRateLimiter &&
    configuredUpstashUrl === url &&
    configuredUpstashToken === token
  ) {
    return upstashRateLimiter;
  }

  const redis = new Redis({ url, token });
  upstashRateLimiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(RATE_LIMIT_MAX_REQUESTS, RATE_LIMIT_WINDOW),
    prefix: 'contact',
  });
  configuredUpstashUrl = url;
  configuredUpstashToken = token;

  return upstashRateLimiter;
}

async function isRateLimited(request: Request): Promise<boolean> {
  const rateLimiter = getUpstashRateLimiter();
  if (!rateLimiter) return isRateLimitedInMemory(request);

  const { success } = await rateLimiter.limit(getClientKey(request));
  return !success;
}

function getSafeErrorDetails(error: unknown): {
  name: string;
  statusCode: number | null;
} {
  if (typeof error !== 'object' || error === null) {
    return { name: 'UNKNOWN', statusCode: null };
  }

  const details = error as { name?: unknown; statusCode?: unknown };
  const name =
    typeof details.name === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(details.name)
      ? details.name
      : 'UNKNOWN';
  const statusCode =
    typeof details.statusCode === 'number' &&
    Number.isInteger(details.statusCode) &&
    details.statusCode >= 100 &&
    details.statusCode <= 599
      ? details.statusCode
      : null;

  return { name, statusCode };
}

function isEmailTimeout(error: unknown): boolean {
  if (error === emailTimeout) return true;
  if (typeof error !== 'object' || error === null) return false;

  const details = error as { code?: unknown; timeoutType?: unknown };
  return (
    details.code === 'ETIMEDOUT' ||
    details.timeoutType === 'CONNECTION_TIMEOUT' ||
    details.timeoutType === 'GREETING_TIMEOUT' ||
    details.timeoutType === 'SOCKET_TIMEOUT'
  );
}

export async function POST(request: Request): Promise<Response> {
  const parsedBody = await parseRequestBody(request);
  if (parsedBody.kind === 'too-large') {
    return jsonResponse({ error: 'Please check your details and try again.' }, 413);
  }
  if (parsedBody.kind === 'invalid') {
    return jsonResponse({ error: 'Please check your details and try again.' }, 400);
  }

  const submission = contactSchema.safeParse(parsedBody.body);
  if (!submission.success) {
    return jsonResponse({ error: 'Please check your details and try again.' }, 400);
  }

  if (submission.data.company_url?.trim()) {
    logContactSmtpDiagnostic('SMTP not attempted: honeypot was filled.');
    return jsonResponse({ success: true });
  }

  try {
    if (await isRateLimited(request)) {
      return jsonResponse({ error: 'Too many messages. Please try again later.' }, 429);
    }
  } catch (error) {
    console.error('Contact rate limit check failed:', getSafeErrorDetails(error));
    return jsonResponse(
      { error: 'Could not send your message. Please try again.' },
      503,
    );
  }

  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, '');
  const recipient = process.env.CONTACT_EMAIL?.trim();
  if (
    !gmailUser ||
    !gmailAppPassword ||
    !recipient ||
    !configuredEmailSchema.safeParse(gmailUser).success ||
    !configuredEmailSchema.safeParse(recipient).success
  ) {
    logContactSmtpDiagnostic('SMTP not attempted: email configuration is missing or invalid.');
    return jsonResponse({ error: 'Contact service is not configured.' }, 503);
  }

  const { name, email, message } = submission.data;
  const text = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;
  const html = [
    `<p><strong>Name:</strong> ${escapeHtml(name)}</p>`,
    `<p><strong>Email:</strong> ${escapeHtml(email)}</p>`,
    '<p><strong>Message:</strong></p>',
    `<pre style="white-space:pre-wrap;font:inherit">${escapeHtml(message)}</pre>`,
  ].join('');

  let transporter: ReturnType<typeof nodemailer.createTransport> | undefined;
  let timeoutHandle: ReturnType<typeof setTimeout> | undefined;

  try {
    transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user: gmailUser, pass: gmailAppPassword },
      connectionTimeout: EMAIL_TIMEOUT_MS,
      greetingTimeout: EMAIL_TIMEOUT_MS,
      socketTimeout: EMAIL_TIMEOUT_MS,
    });
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutHandle = setTimeout(() => {
        reject(emailTimeout);
      }, EMAIL_TIMEOUT_MS);
    });
    const mailOptions = {
      from: gmailUser,
      to: recipient,
      replyTo: email,
      subject: 'New Portfolio Contact Message',
      text,
      html,
    };
    logContactSmtpDiagnostic('Submitting message to Gmail SMTP.', {
      fromMatchesConfiguredGmailUser: mailOptions.from === gmailUser,
      toMatchesConfiguredRecipient: mailOptions.to === recipient,
      replyToMatchesSubmittedEmail: mailOptions.replyTo === email,
    });
    const result = await Promise.race([
      transporter.sendMail(mailOptions),
      timeoutPromise,
    ]);

    const configuredRecipientMatches = (address: string | { address: string }) =>
      (typeof address === 'string' ? address : address.address).toLowerCase() ===
      recipient.toLowerCase();
    const recipientAccepted = result.accepted.some(configuredRecipientMatches);
    const recipientRejected = result.rejected.some(configuredRecipientMatches);
    const responseCode = /^\d{3}/.exec(result.response)?.[0] ?? null;

    logContactSmtpDiagnostic('Nodemailer result.', {
      messageId: result.messageId,
      acceptedCount: result.accepted.length,
      configuredRecipientAccepted: recipientAccepted,
      rejectedCount: result.rejected.length,
      configuredRecipientRejected: recipientRejected,
      responseCode,
    });

    if (!recipientAccepted || recipientRejected) {
      console.error('Contact email delivery failed:', {
        name: 'RecipientRejected',
        statusCode: null,
      });
      return jsonResponse(
        { error: 'Could not send your message. Please try again.' },
        502,
      );
    }
  } catch (error) {
    const timedOut = isEmailTimeout(error);
    const safeError = timedOut
      ? { name: 'TimeoutError', statusCode: 504 }
      : getSafeErrorDetails(error);
    logContactSmtpDiagnostic('SMTP submission failed.', {
      outcome: timedOut ? 'timeout' : 'error',
      errorName: safeError.name,
      statusCode: safeError.statusCode,
    });
    console.error(
      'Contact email delivery failed:',
      safeError,
    );
    return jsonResponse(
      { error: 'Could not send your message. Please try again.' },
      timedOut ? 504 : 502,
    );
  } finally {
    if (timeoutHandle) clearTimeout(timeoutHandle);
    transporter?.close();
  }

  return jsonResponse({ success: true });
}
