'use client';

import { BriefcaseBusiness, Code2, Workflow } from 'lucide-react';
import { useState } from 'react';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/primitives/tabs';
import { skillGroups } from '@/data/skills';

function getGroupIcon(icon: (typeof skillGroups)[number]['icon']) {
  switch (icon) {
    case 'code':
      return <Code2 aria-hidden="true" className="h-4 w-4" />;
    case 'backend':
      return <BriefcaseBusiness aria-hidden="true" className="h-4 w-4" />;
    case 'product':
      return <Workflow aria-hidden="true" className="h-4 w-4" />;
    default:
      return null;
  }
}

export function SkillsTabs() {
  const [selectedGroup, setSelectedGroup] = useState(skillGroups[0].title);
  return (
    <Tabs
      value={selectedGroup}
      onValueChange={setSelectedGroup}
      className="gap-5"
    >
      <TabsList
        aria-label="Skill areas"
        className="h-auto min-h-11 w-full flex-wrap justify-start gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1 sm:w-fit"
      >
        {skillGroups.map((group) => (
          <TabsTrigger
            key={group.title}
            value={group.title}
            className="min-h-11 flex-none rounded border-0 px-4 text-[var(--text-muted)] hover:text-[var(--text)] data-active:border data-active:border-[var(--border)] data-active:bg-[var(--surface-raised)] data-active:text-[var(--text)] data-active:shadow-none focus-visible:border-[var(--text-muted)] focus-visible:ring-2 focus-visible:ring-[var(--text-muted)] focus-visible:outline-transparent!"
          >
            {getGroupIcon(group.icon)}
            {group.title}
          </TabsTrigger>
        ))}
      </TabsList>

      {skillGroups.map((group) => (
        <TabsContent key={group.title} value={group.title}>
          {selectedGroup === group.title && (
            <ul
              aria-label={`${group.title} skills`}
              className="grid border-t border-[var(--border)] sm:grid-cols-2"
            >
              {group.items.map((item) => (
                <li
                  key={item}
                  className="flex min-h-14 items-center gap-3 border-b border-[var(--border)] px-0 py-4 text-sm text-[var(--text-muted)]"
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--text-muted)]"
                  />
                  {item}
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      ))}
    </Tabs>
  );
}
