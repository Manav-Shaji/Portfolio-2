import { skillGroups } from '@/data/skills';

export function HeroVisual() {
  return (
    <div
      role="img"
      aria-label={`Skill groups: ${skillGroups.map((group) => group.title).join(', ')}.`}
      className="hero-skill-stack relative mx-auto h-[18rem] w-full max-w-[26rem] transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:h-[20rem] lg:ml-auto"
    >
      {skillGroups.map((group, index) => (
        <div
          key={group.title}
          className="hero-skill-card premium-border premium-card rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-xs tracking-[0.16em] text-[var(--accent)]">
              0{index + 1}
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Skill group
            </span>
          </div>
          <span className="mt-3 block text-lg font-medium text-[var(--text)]">
            {group.title}
          </span>
          <div className="mt-3 flex flex-wrap gap-2">
            {group.items.slice(0, 3).map((item) => (
              <span
                key={item}
                className="rounded-full border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-1 text-xs text-[var(--text-muted)]"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
