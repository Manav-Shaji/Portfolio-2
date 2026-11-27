# Portfolio UI Audit

## Scope

Audit of the live desktop UI at `http://localhost:3000/`. The audit is based on the rendered page and the components and styles that produce it.

No implementation files were changed.

## Overall assessment

The portfolio is visually coherent and has a solid hierarchy, but the current execution is diluted by repeated effects and template-like treatment. The interface competes with the work it is meant to present.

## Signs found

### Effects and atmosphere

- The dot grid, cursor spotlight, hero glow, vignette, grain, border sheens, progress glow, and hover glows compete with the content.
- The custom cursor, cursor labels, and cursor-reactive effects add device decoration rather than helping users understand or navigate the page.
- The border animation, 3D project tilt, project parallax, and global reveal treatments create too much movement across the screen.
- The current atmosphere can feel more like a visual effects demonstration than a portfolio focused on engineering work.

Relevant files:

- [components.css](src/styles/components.css)
- [SiteEffects.tsx](src/components/effects/SiteEffects.tsx)

### Color

- Mint is used throughout the interface: navigation, labels, buttons, cards, cursor, ticker, and decorative lines.
- The accent has too little hierarchy because it appears in too many places.
- The #050505, #101312, and mint palette is restrained but not distinctive enough to belong unmistakably to this portfolio.

Relevant files:

- [tokens.css](src/styles/tokens.css)
- [base.css](src/styles/base.css)

### Typography

- The oversized headline with negative tracking and an italic serif accent has a familiar creative-agency character.
- Uppercase mono labels with wide tracking are repeated across every section.
- The headline is long and states a broad goal rather than a specific role or body of work.

Relevant files:

- [Hero.tsx](src/components/sections/Hero.tsx)
- [components.css](src/styles/components.css)

### Hero

- “I build thoughtful digital experiences for people and products” could describe almost any product designer or developer.
- The secondary line, “Reliable software,” adds a second proposition without strengthening the first.
- The availability label, headline, introduction, two actions, social links, and stacked skill cards create too many simultaneous ideas.
- The stacked and rotated skill cards are decorative and do not prove the skills or show the kind of work Manav builds.

Relevant file:

- [Hero.tsx](src/components/sections/Hero.tsx)

### Components and layout

- Pills, rounded cards, section indices, and equal project cards repeat a narrow component rhythm.
- The header is a wide floating pill with an initial monogram and a second pill-shaped Resume action.
- The About and Work sections use similar visual treatment, so the page can read as a series of interchangeable sections.
- Project cards use UR, SI, and OS initials instead of showing recognizable interface previews.
- The skills tabs, badge lists, and about chips do not have enough hierarchy or visual distinction.

Relevant files:

- [Navigation.tsx](src/components/ui/Navigation.tsx)
- [About.tsx](src/components/sections/About.tsx)
- [Work.tsx](src/components/sections/Work.tsx)
- [ProjectCard.tsx](src/components/sections/ProjectCard.tsx)
- [Skills.tsx](src/components/sections/Skills.tsx)

### Motion

- The technology ticker, 3D tilt, card parallax, custom cursor, animated borders, and entrance reveals are active for longer than needed or repeated too often.
- Several of these effects animate without clarifying hierarchy or user flow.
- The project cards use hover transforms and glow-like shadows that should become quieter surface or border changes.

## Proposed design direction

### Product

A full-stack and frontend portfolio that helps recruiters and hiring managers evaluate Manav’s work quickly.

### Character

Precise, grounded, editorial, quietly technical.

### World

Engineering notebooks and architectural drawings in warm graphite, with mint reserved for meaningful status and action.

### Moments

- Real project interfaces in the Work section.
- A restrained technical composition in the hero.
- Clear, useful figures and facts in About and Contact.

### Signature

A consistent ruled-line detail, small numbered markers, and live status dots used only where they explain structure or availability.

## Recommended design pass

1. **Spacing:** restore a consistent 4px rhythm, reduce decorative gaps, and make section hierarchy come from spacing rather than repeated cards.
2. **Color:** keep the graphite surfaces neutral and limit mint to primary actions, active status, and one or two important moments.
3. **Icons:** remove decorative emoji and align all Lucide icons at one size and stroke.
4. **Copy:** shorten the hero proposition and replace broad claims with role-specific, factual language.
5. **Type:** keep the interface face established by the project and remove italic serif display treatment.
6. **Layout:** make the hero more editorial and asymmetric; preserve the existing section order.
7. **Details:** replace floating pills and repeated badges with restrained controls, numbered rules, and quiet metadata.
8. **Visuals:** replace stacked skill cards and project initials with credible product previews and real interface moments.
9. **Motion:** remove looping, parallax, custom cursor, border sheen, and 3D tilt; keep only short state and reveal transitions.

## Work to keep

- Existing portfolio content and section order.
- Existing navigation destinations.
- Resume and contact actions.
- Project, skills, About, and Contact functionality.
- The established mint accent as the basis for a controlled accent color.

## Approval status

The audit is complete. No design direction or implementation has been approved for editing.

---

Audit format adapted from `unslop` by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), licensed under CC BY 4.0.
