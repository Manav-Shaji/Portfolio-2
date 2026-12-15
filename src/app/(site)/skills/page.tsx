import type { Metadata } from 'next';
import { Skills } from '@/components/sections/Skills';

export const metadata: Metadata = {
  title: 'Skills',
  description: 'View the frontend, backend, and tool skills used across Manav Shaji projects.',
  alternates: { canonical: '/skills' },
};

export default function SkillsPage() {
  return <Skills />;
}
