export type SocialIcon = 'github' | 'linkedin' | 'mail';

const linkedin = 'https://www.linkedin.com/in/manavshaji/';

export const introStats = [
  ['MCA graduate', '2026'],
  ['Focus', 'Full-Stack & Frontend'],
  ['Based in', 'India'],
];

export const profile = {
  name: 'Manav Shaji',
  role: 'Frontend & Full-Stack Developer',
} as const;

export const focusPoints = [
  'Building responsive interfaces with a strong eye for usability and detail.',
  'Connecting front-end design to backend data flows and production constraints.',
  'Improving workflow clarity through cleaner architecture and thoughtful iteration.',
] as const;

export const aboutStatement =
  'I enjoy turning product requirements into experiences that feel clear, polished, and reliable. My work sits at the intersection of design thinking, front-end craft, and practical engineering decisions that keep teams moving.';

const siteData = {
  email: 'manav.shaji.m@gmail.com',
  linkedin,
  resumeUrl: '/Resume.pdf' as string | null,
  marquee: [
    'React',
    'Next.js',
    'TypeScript',
    'Tailwind CSS',
    'GSAP',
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
      href: `mailto:${siteData.email}`,
      icon: 'mail',
    },
  ] satisfies ReadonlyArray<{
    label: string;
    href: string;
    icon: SocialIcon;
  }>,
} as const;
