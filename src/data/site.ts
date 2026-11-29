export type SocialIcon = 'github' | 'linkedin' | 'mail';

const linkedin = 'https://www.linkedin.com/in/manavshaji/';

export const introStats = [
  ['MCA graduate', '2026'],
  ['Focus', 'Full-Stack & Frontend'],
  ['Based in', 'Kozhikode, Kerala'],
];

export const profile = {
  name: 'Manav Shaji',
  role: 'Full-Stack Developer',
} as const;

export const focusPoints = [
  'I build responsive interfaces with attention to usability and detail.',
  'I connect interface work to backend data flows and production needs.',
  'I use clear structure and iteration to improve how features fit together.',
] as const;

export const aboutStatement =
  'I work across frontend development and full-stack features, from interface details to the data flows behind them. I aim for usable interfaces and practical implementation.';

const siteData = {
  email: 'manav.shaji.m@gmail.com',
  linkedin,
  resumeUrl: '/Resume.pdf' as string | null,
  marquee: [
    'React',
    'Next.js',
    'TypeScript',
    'Tailwind CSS',
    'Motion',
    'Node.js',
    'Python',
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
