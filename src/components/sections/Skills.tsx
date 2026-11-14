import { Reveal } from '@/components/effects/Reveal';
import { SkillsTabs } from './SkillsTabs';

export function Skills() {
  return (
    <section id="skills" className="py-[var(--section-space)]">
      <div className="mb-8 flex items-center gap-3">
        <h2
          aria-label="Skills"
          className="section-title font-semibold tracking-[-0.04em] text-[var(--text)]"
        >
          <Reveal variant="mask" as="span" underline>
            <span className="section-index" aria-hidden="true">
              03 —{' '}
            </span>
            <span className="section-title-word section-title-keyword">Skills</span>
          </Reveal>
        </h2>
      </div>

      <SkillsTabs />
    </section>
  );
}
