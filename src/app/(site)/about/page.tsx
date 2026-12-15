import type { Metadata } from 'next';
import { About } from '@/components/sections/About';

export const metadata: Metadata = {
  title: 'About',
  description: 'Learn about Manav Shaji, a full-stack developer focused on responsive web products.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return <About />;
}
