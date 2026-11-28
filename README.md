# Manav Shaji — Portfolio

The source for Manav Shaji’s frontend and full-stack developer portfolio. Built with Next.js App Router, React, TypeScript, and Tailwind CSS v4.

## What’s inside

- Portfolio sections for profile, work, skills, and contact.
- A system-aware theme toggle with persistent light/dark selection.
- Keyboard-accessible project details and tab navigation.
- A validated contact form with optional Gmail SMTP delivery.
- Responsive layouts and reduced-motion support.

## Get started

Requirements: Node.js and npm.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The site runs without email credentials; contact delivery is unavailable until SMTP variables are configured.

For local email delivery, copy `.env.example` to `.env` only if you do not already have a local `.env` file.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run the Vitest suite |
| `npm run test:watch` | Run Vitest in watch mode |

## Contact form and email

The `/api/contact` route validates submissions and enforces a request-size limit, honeypot, rate limit, HTML escaping, and SMTP timeouts. Automated tests mock Nodemailer; they do not send email.

To enable delivery:

1. Enable 2-Step Verification on the Gmail account used to send messages.
2. Create a Google App Password. Do not use the account’s regular password.
3. Add the values below to `.env` for local development or the deployment environment for production.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production | Public site origin for canonical and social metadata. Use the deployed HTTPS origin in production; localhost is for local development. |
| `GMAIL_USER` | Email delivery | Gmail account that created the App Password; used as the sender. |
| `GMAIL_APP_PASSWORD` | Email delivery | Gmail App Password. Keep it server-side; never add a `NEXT_PUBLIC_` prefix. |
| `CONTACT_EMAIL` | Email delivery | Recipient inbox for portfolio enquiries. |

Set `NEXT_PUBLIC_SITE_URL` before building for production. If deployment variables change, rebuild and redeploy. Keep `.env` and all credentials out of version control.

### Rate-limit note

The contact route currently keeps rate-limit counters in process memory. Limits are best-effort and are not shared across multiple server instances. In production, the route uses Vercel’s trusted client identity when available; missing identity falls back to a shared `unknown` bucket.

### Troubleshooting delivery

- Check the deployment’s function logs for the SMTP error code or timeout type. The route does not log message contents, email addresses, or credentials.
- Verify that `GMAIL_USER` matches the account that created the App Password, and that the password was copied correctly.
- Check Gmail’s Sent folder, spam, account security alerts, and any Google Workspace restrictions.
- A `429` response means the rate limit was reached; wait for its window to pass.
- Redeploy after changing production environment variables.

## Update portfolio content

- **Projects:** Edit [`src/data/projects.ts`](./src/data/projects.ts). Add a destination only when a real project URL is available; keep unavailable previews honest.
- **Skills:** Edit [`src/data/skills.ts`](./src/data/skills.ts).
- **Profile, email, social links, and resume URL:** Edit [`src/data/site.ts`](./src/data/site.ts).
- **Resume file:** Replace [`public/Resume.pdf`](./public/Resume.pdf) and keep its filename capitalization in sync with `site.resumeUrl`. See [`public/README.md`](./public/README.md).

## Project structure

```text
src/
├── app/           # App Router, page metadata, and contact API
├── components/
│   ├── effects/   # Smooth scrolling and page progress
│   ├── primitives/ # Shared accessible UI primitives
│   ├── sections/  # Portfolio sections and component tests
│   └── ui/        # Navigation, theme control, and shared UI
├── data/          # Portfolio content
├── hooks/         # Media and motion-preference hooks
├── lib/           # Contact, metadata, theme, and asset helpers
└── styles/        # Design tokens and global/component styles
tests/
├── app/           # Page tests
├── components/    # React section and UI tests
└── hooks/         # Hook tests
```

React component and hook tests live in `tests/`; API and utility `.test.ts` files remain beside their implementations.
