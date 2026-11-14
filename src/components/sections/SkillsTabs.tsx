'use client';

import { BriefcaseBusiness, Code2, MapPin } from 'lucide-react';
import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/primitives/tabs';
import { skillGroups } from '@/data/skills';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

function getGroupIcon(icon: (typeof skillGroups)[number]['icon']) {
  switch (icon) {
    case 'code':
      return <Code2 aria-hidden="true" className="h-4 w-4" />;
    case 'backend':
      return <BriefcaseBusiness aria-hidden="true" className="h-4 w-4" />;
    case 'product':
      return <MapPin aria-hidden="true" className="h-4 w-4" />;
    default:
      return null;
  }
}

export function SkillsTabs() {
  const [selectedGroup, setSelectedGroup] = useState(skillGroups[0].title);
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <Tabs
      value={selectedGroup}
      onValueChange={setSelectedGroup}
      className="gap-5"
    >
      <TabsList
        aria-label="Skill areas"
        className="h-auto min-h-11 w-full flex-wrap justify-start gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] p-1 sm:w-fit"
      >
        {skillGroups.map((group) => (
          <TabsTrigger
            key={group.title}
            value={group.title}
            className="min-h-11 flex-none rounded-full border-0 px-4 text-[var(--text-muted)] hover:text-[var(--text)] data-active:bg-[var(--surface-raised)] data-active:text-[var(--text)] data-active:shadow-none focus-visible:border-[var(--accent)] focus-visible:ring-[var(--accent)]"
          >
            {getGroupIcon(group.icon)}
            {group.title}
          </TabsTrigger>
        ))}
      </TabsList>

      {skillGroups.map((group) => (
        <TabsContent key={group.title} value={group.title}>
          {selectedGroup === group.title && (
            <motion.ul
              aria-label={`${group.title} skills`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: 'easeOut' }}
              className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
            >
              {group.items.map((item) => (
                <li
                  key={item}
                  className="premium-border premium-card flex min-h-14 items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text-muted)]"
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]"
                  />
                  {item}
                </li>
              ))}
            </motion.ul>
          )}
        </TabsContent>
      ))}
    </Tabs>
  );
}
