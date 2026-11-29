import type { CSSProperties } from 'react';

type Props = {
  items: readonly string[];
};

export function Marquee({ items }: Props) {
  const marqueeStyle: CSSProperties & { '--tech-marquee-columns': number } = {
    '--tech-marquee-columns': items.length,
  };

  return (
    <div className="tech-marquee" role="group" aria-label="Technology highlights">
      <ul className="sr-only" aria-label="Technology highlights">
        {items.map((technology) => (
          <li key={technology}>{technology}</li>
        ))}
      </ul>
      <div className="tech-marquee-list" aria-hidden="true" style={marqueeStyle}>
        {items.map((technology) => (
          <span className="tech-marquee-item" key={technology}>
            {technology}
          </span>
        ))}
      </div>
    </div>
  );
}
