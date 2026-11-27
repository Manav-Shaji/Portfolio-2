import { skillGroups } from '@/data/skills';

export function HeroVisual() {
  return (
    <div
      role="img"
      aria-label={`Skill groups: ${skillGroups.map((group) => group.title).join(', ')}.`}
      className="hero-skill-stack w-full lg:max-w-[24rem] lg:justify-self-end"
    >
      {skillGroups.map((group, index) => (
        <div
          key={group.title}
          className="hero-skill-row"
        >
          <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
            0{index + 1}
          </span>
          <span className="text-base font-medium text-[var(--text)]">
            {group.title}
          </span>
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {group.items.slice(0, 3).map((item) => (
              <span key={item} className="text-xs text-[var(--text-muted)]">
                {item}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
