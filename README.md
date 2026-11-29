# Manav Shaji — Portfolio

The source for Manav Shaji’s frontend and full-stack developer portfolio. Built with Next.js App Router, React, TypeScript, and Tailwind CSS v4.

## What’s inside

- Portfolio sections for profile, work, skills, and contact.
- A system-aware theme toggle with persistent light/dark selection.
- Keyboard-accessible project details and tab navigation.
- A validated contact form with Gmail SMTP email delivery.
- Responsive layouts and reduced-motion support.

## Get started

Requirements: Node.js and npm.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without the Gmail SMTP variables, the contact section displays a direct email link instead of the form.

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

The `/api/contact` route validates submissions and enforces a request-size limit, honeypot, rate limit, HTML escaping, and an email-delivery timeout. Automated tests mock Nodemailer; they do not send email.

To enable delivery:

1. Enable 2-Step Verification on the Gmail account used to send contact messages.
2. Create a Google App Password for mail. Use this App Password as `GMAIL_APP_PASSWORD`; the displayed spaces are removed automatically. Do not use your regular Gmail password. Google Workspace policies may restrict App Passwords.
3. Configure the environment variables below. Keep the App Password and Upstash token server-side and out of version control.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production | Public site origin for canonical and social metadata. Use the deployed HTTPS origin in production; localhost is for local development. |
| `GMAIL_USER` | Email delivery | Gmail address used as the sender. |
| `GMAIL_APP_PASSWORD` | Email delivery | App Password for `GMAIL_USER`. Never use the regular account password or add a `NEXT_PUBLIC_` prefix. |
| `CONTACT_EMAIL` | Email delivery | Recipient inbox for portfolio enquiries. |
| `UPSTASH_REDIS_REST_URL` | Recommended | REST URL for the Upstash Redis database used to share contact rate limits. |
| `UPSTASH_REDIS_REST_TOKEN` | Recommended | Server-side REST token for Upstash Redis. Keep it out of client-side variables and version control. |

For local development, copy `.env.example` to `.env` only if you do not already have a local `.env` file, then set the Gmail App Password and any recommended Upstash values. `.env` and `.env.local` are ignored by Git.

In Vercel, add the same required mail variables to **Production** and **Preview** separately. Add `NEXT_PUBLIC_SITE_URL` with the appropriate public origin for each environment and configure both Upstash variables to retain a shared rate limit. Do not expose the Gmail App Password or Upstash token through `NEXT_PUBLIC_` variables. Redeploy after changing environment variables.

To test the contact form, run `npm run dev`, submit a valid message, and verify that it reaches `CONTACT_EMAIL` with the visitor's address as Reply-To. Automated tests mock SMTP and never send email. Gmail may apply account sending limits or security policies; verify the account's current restrictions if delivery fails.

### Rate-limit note

The contact route uses Upstash Redis for a shared sliding-window limit of five valid submissions per client IP in ten minutes. If either Upstash variable is missing, it logs one warning and falls back to a per-instance in-memory limiter.

### Troubleshooting delivery

- Confirm 2-Step Verification is enabled and `GMAIL_APP_PASSWORD` is an App Password for `GMAIL_USER`, not the regular account password.
- Confirm `GMAIL_USER`, `GMAIL_APP_PASSWORD`, and `CONTACT_EMAIL` are set in the active environment and that the Vercel deployment was rebuilt after changes.
- Keep secrets such as `GMAIL_APP_PASSWORD` and `UPSTASH_REDIS_REST_TOKEN` server-side; never add a `NEXT_PUBLIC_` prefix.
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
│   ├── effects/   # Page scroll progress
│   ├── primitives/ # Shared accessible UI primitives
│   ├── sections/  # Portfolio sections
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
