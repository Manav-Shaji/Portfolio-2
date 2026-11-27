export function HeroVisual() {
  return (
    <div
      role="group"
      aria-label="Frontend, application, and data technologies"
      className="hero-engineering-map w-full lg:max-w-[24rem] lg:justify-self-end"
    >
      <div className="engineering-map-header">
        <span>Development map</span>
        <span className="font-mono tabular-nums">01—03</span>
      </div>
      <div className="engineering-map-row">
        <span className="engineering-map-index">01</span>
        <div>
          <p>Interface</p>
          <span>React · Next.js · TypeScript</span>
        </div>
      </div>
      <div className="engineering-map-row">
        <span className="engineering-map-index">02</span>
        <div>
          <p>Application</p>
          <span>Node.js · REST APIs · Motion</span>
        </div>
      </div>
      <div className="engineering-map-row">
        <span className="engineering-map-index">03</span>
        <div>
          <p>Data</p>
          <span>PostgreSQL · Supabase · Python</span>
        </div>
      </div>
    </div>
  );
}
