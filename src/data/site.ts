export type SocialIcon = 'github' | 'linkedin' | 'mail';

const linkedin = 'https://www.linkedin.com/in/manavshaji/';

export const introStats = [
  ['MCA graduate', '2026'],
  ['Current training', 'MERN stack'],
  ['Based in', 'Kozhikode, Kerala'],
];

export const profile = {
  name: 'Manav Shaji',
  role: 'Full-Stack Developer',
} as const;

export const focusPoints = [
  'Designing forms that work on small screens and with a keyboard.',
  'Connecting React components to Express routes.',
  'Handling slow requests and showing useful error messages.',
] as const;

export const aboutStatement =
  'I’m Manav Shaji, a developer based in Kozhikode, Kerala. I’ve completed my MCA and I’m currently training in the MERN stack.';

export const aboutInterests =
  'I enjoy building a feature from the first tap to the API response. With a form, for example, I like figuring out how to make it easy to fill in on a phone, validate the data on the server and help someone recover if a request fails.';

const siteData = {
  email: 'manav.shaji.m@gmail.com',
  linkedin,
  resumeUrl: '/Resume.pdf' as string | null,
  marquee: [
    'React',
    'Next.js',
    'JavaScript',
    'CSS',
    'Bootstrap',
    'Motion',
    'Node.js',
    'PostgreSQL',
  ],
} as const;

export const site = {
  ...siteData,
  socials: [
    {
      label: 'GitHub',
      href: 'https://github.com/Manav-Shaji',
      icon: 'github',
    },
    {
      label: 'LinkedIn',
      href: linkedin,
      icon: 'linkedin',
    },
    {
      label: 'Email',
      href: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(siteData.email)}`,
      icon: 'mail',
    },
  ] satisfies ReadonlyArray<{
    label: string;
    href: string;
    icon: SocialIcon;
  }>,
} as const;
