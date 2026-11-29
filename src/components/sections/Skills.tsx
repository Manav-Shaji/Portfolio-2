import { SkillsTabs } from './SkillsTabs';

export function Skills() {
  return (
    <section id="skills" className="pt-0 pb-[var(--section-space)]">
      <div className="mb-10 flex items-end justify-between gap-4 border-b border-[var(--border)] pb-4">
        <h2
          aria-label="Skills"
          className="section-title font-semibold text-[var(--text)]"
        >
          <span className="section-index" aria-hidden="true">03 — </span>
          <span className="section-title-word">Skills</span>
        </h2>
      </div>

      <SkillsTabs />
    </section>
  );
}
