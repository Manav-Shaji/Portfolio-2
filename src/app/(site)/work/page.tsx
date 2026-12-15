import type { Metadata } from 'next';
import { Work } from '@/components/sections/Work';

export const metadata: Metadata = {
  title: 'Work',
  description: 'Explore selected main and mini projects by Manav Shaji.',
  alternates: { canonical: '/work' },
};

export default function WorkPage() {
  return <Work />;
}
