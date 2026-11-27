type Props = {
  items: readonly string[];
};

export function Marquee({ items }: Props) {
  return (
    <div className="tech-marquee" role="group" aria-label="Technology highlights">
      <ul className="sr-only" aria-label="Technology highlights">
        {items.map((technology) => (
          <li key={technology}>{technology}</li>
        ))}
      </ul>
      <div className="tech-marquee-list" aria-hidden="true">
        {items.map((technology) => (
          <span className="tech-marquee-item" key={technology}>
            {technology}
          </span>
        ))}
      </div>
    </div>
  );
}
