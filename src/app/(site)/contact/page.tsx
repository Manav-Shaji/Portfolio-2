import type { Metadata } from 'next';
import { Contact } from '@/components/sections/Contact';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contact Manav Shaji about full-stack development opportunities and projects.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return <Contact />;
}
