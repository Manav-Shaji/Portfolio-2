# Portfolio Performance Optimization Report

## 1. Executive summary

The repository already uses a statically generated root route, server-first page composition, a viewport-lazy-loaded contact form, passive-friendly interaction patterns, reduced-motion-aware Motion, and a clean dependency audit.

The justified changes from this pass were narrow:

- Removed unused `sonner` client dependency and its unused toast renderer.
- Converted the scroll progress bar from a layout-affecting `width` animation to a compositor-friendly `transform: scaleX(...)`.
- Removed one confirmed unused CSS selector.
- Preserved existing UI, APIs, SMTP behavior, validation, lazy loading, and motion behavior.

No bundle-size reduction can be claimed from the available build evidence because the aggregate `.next/static` size remained 1.4 MB and the measured route asset set did not expose a smaller JS chunk after Sonner removal. The change is a dependency and implementation cleanup; it is not presented as a measured bundle win.

## 2. Initial performance baseline

Baseline production build:

- Next.js 16.4.6 production build completed successfully.
- Route `/` was prerendered as static.
- `/api/contact` remained dynamic.
- `.next/static` size: approximately 1.4 MB.
- `.next/static/chunks`: approximately 1.1 MB.
- Largest measured JS chunk: 229,288 bytes.
- Largest measured CSS chunk: 67,380 bytes.
- Font assets: approximately 316 KB across `.next/static/media`.
- Vitest: 17 test files passed, 80 tests passed.
- `npm audit`: 0 vulnerabilities.

Baseline build warning:

- Next reported that `metadataBase` was not set for resolving social Open Graph/Twitter images and used `http://localhost:3000` in that build environment. The source uses `NEXT_PUBLIC_SITE_URL` when it is available, so no secret or environment file was inspected.

## 3. Problems identified

### PERFORMANCE

- Scroll progress used `width` updates with a CSS transition. Width is layout-affecting and was less suitable than a transform for frequent scroll feedback.
- The page progress JS updated a percentage CSS custom property on every animation-frame-throttled scroll event.
- Sonner was installed and rendered as a Toaster but no `toast()` call or Sonner UI usage exists in source.

### RENDERING

- No excessive parent re-renders or redundant state were confirmed.
- Theme state is already externalized through `useSyncExternalStore`.
- `useMemo` in `ThemeProvider` stabilizes the context value and is justified because theme context consumers would otherwise receive a new object.
- Contact form state, modal state, tab state, and navigation state are independent and purposeful.

### BUNDLE SIZE

- The Sonner package was unused and removable.
- `tw-animate-css` is used by Sheet animation utility classes and should remain.
- Motion is used for real modal/layout and contact entrance interactions, so it should remain.
- Radix, React Hook Form, Zod, Upstash, Nodemailer, and Vercel Analytics correspond to actual application features and were not speculative replacements.

### CSS

- `.hero-skill-stack` was a confirmed unused selector.
- The progress bar used a layout-affecting width transition.
- Tailwind and custom CSS are one stylesheet pipeline, and no duplicate declaration or conflicting design system was confirmed in the initial audit.

### SERVER/CLIENT BOUNDARIES

- The homepage is server-rendered.
- Interactive sections are appropriately client components.
- The contact form remains viewport-lazy-loaded through `ContactFormLoader`.
- `SkillsTabs`, modals, navigation, theme control, and scroll progress remain client components because they require browser APIs or state.

### SEO

- Root metadata, canonical URL support, Open Graph, Twitter metadata, robots, sitemap, JSON-LD person schema, and headings exist.
- `metadataBase` depends on `NEXT_PUBLIC_SITE_URL` and needs that variable in the production environment to avoid localhost fallback.
- Heading hierarchy and image alt handling were not changed.

### ACCESSIBILITY

- The existing progressbar, skip link, labels, dialog focus behavior, mobile menu, reduced-motion handling, and 44px targets were preserved.
- Scroll progress is pointer-free and has an accessible progress role.
- No accessibility regression was observed in browser smoke tests.

## 4. Problems found not changed

- No profile or project `<img>` assets are currently present in `public`; placeholders are intentional. Next `<Image>` would require real raster assets and meaningful dimensions, so no speculative image migration was made.
- Font loading uses Next's Inter and Geist Mono subsets. Both are used by the design, and no unused font family was confirmed.
- `tw-animate-css` is active through Radix Sheet classes and is not removable.
- The contact form's Motion entrance and the card/layout Motion transitions support existing interactions and remain active.
- The project cards and profile cards already lazy-guard portal rendering until opened.
- Navigation only installs a manual scroll/resize fallback when `IntersectionObserver` is unavailable.
- The contact API's body limit, honeypot, HTML escaping, Upstash/in-memory fallback, timeout, and safe error handling remain unchanged.

## 5. Changes implemented

### Sonner removal

- Removed `Toaster` and the unused theme prop render from `ThemeProvider`.
- Removed `sonner` from `package.json` and `package-lock.json`.
- Category: `BUNDLE SIZE`, `MAINTAINABILITY`.
- Evidence: Sonner had no `toast()` calls or other source usage.

### Scroll progress transform

- Changed scroll progress JS from `--progress: 0%` to `--progress: 0..1`.
- Changed CSS progress indicator from `width: var(--progress)` to `transform: scaleX(var(--progress))`.
- Added `transform-origin: left center` and `will-change: transform`.
- Category: `PERFORMANCE`, `RENDERING`.
- Evidence: transform can avoid layout updates for a scroll indicator.

### CSS cleanup

- Removed unused `.hero-skill-stack` selector.
- Category: `CSS`, `MAINTAINABILITY`.
- Evidence: no source selector or markup reference was present.

## 6. Files modified

- `package.json`: removed unused `sonner` dependency.
- `package-lock.json`: removed Sonner package and dependency metadata.
- `src/components/ui/ThemeProvider.tsx`: removed unused Toaster rendering/import.
- `src/components/effects/ScrollProgress.tsx`: stores normalized progress for transform scaling.
- `src/styles/components.css`: removes unused selector and uses transform-based progress animation.

No contact, API, SMTP, validation, environment, `.env`, navigation copy, project content, or design-system token files were changed.

## 7. Bundle-size comparison

Available evidence:

| Metric | Baseline | Post-change | Change |
|---|---:|---:|---:|
| `.next/static` | ~1.4 MB | ~1.4 MB | No measurable change |
| `.next/static/chunks` | ~1.1 MB | ~1.1 MB | No measurable change |
| Largest JS chunk | 229,288 bytes | 229,288 bytes | 0 bytes |
| Largest CSS chunk | 67,380 bytes | 67,361 bytes | -19 bytes |
| Direct dependency audit | 0 vulnerabilities | 0 vulnerabilities | No change |

The Sonner package removal is a dependency cleanup, but Turbopack's post-build chunk composition did not show a measurable route/chunk reduction. No runtime bundle percentage is claimed.

## 8. Build and test results

Post-change results:

- `npx vitest run`: 17 test files passed, 80 tests passed.
- `npx tsc --noEmit`: passed.
- `npm run lint`: passed.
- `npm run build`: passed.
- `npm audit`: 0 vulnerabilities.
- `git diff --check`: passed.

Build route output remains:

- `/`: static
- `/api/contact`: dynamic
- `_not-found`: static
- robots, sitemap, icon, Open Graph, and Apple icon routes generated successfully.

## 9. Browser performance and interaction comparison

A local browser smoke test was available after implementation.

Post-change desktop/remote-browser viewport:

- DOMContentLoaded: 438.6 ms
- Load event: 636.9 ms
- Document transfer size: 22,094 bytes
- Observed loaded JS transfer total: 34,535 bytes
- Observed loaded CSS transfer total: 13,845 bytes
- JS resources: 23
- CSS resources: 1
- Document width: 1014 px
- Viewport width: 1014 px
- No horizontal overflow observed

Post-change mobile smoke test:

- 375 px viewport had no horizontal overflow.
- Mobile navigation opened successfully.
- Theme switching worked.
- Backend skill tab selection worked.
- Profile dialog opened and closed.

There is no before-browser measurement to compare, so no LCP, CLS, INP, or time-to-interaction regression/improvement is claimed.

## 10. Accessibility and SEO findings

### Accessibility

- No change to semantic structure, form labels, dialog names, focus traps, or honeypot behavior.
- Scroll progress remains an accessible `progressbar`.
- Reduced-motion CSS is preserved.
- Motion components continue to derive duration from `prefers-reduced-motion`.

### SEO

- Metadata, canonical URL support, Open Graph, Twitter card, JSON-LD, robots, and sitemap remain intact.
- `NEXT_PUBLIC_SITE_URL` is the source of the production metadata base.
- No environment file was read or changed.

## 11. Remaining optimization opportunities

These remain optional and should be handled only with profiling evidence:

- Add real profile/project assets and use `next/image` only when dimensions and source ratios are known.
- Measure route/chunk loading with a production Lighthouse trace before changing Motion or Radix boundaries.
- Evaluate contact form lazy loading behavior with real network throttling and CLS measurement.
- Add a test for scroll-progress normalization and cleanup if scroll behavior becomes a recurring regression target.
- Evaluate whether Vercel Analytics should be loaded only in production if it is not already handled by the package.
- Replace or remove `tw-animate-css` only if Radix Sheet animation utilities are migrated away.
- Set `NEXT_PUBLIC_SITE_URL` in production if it is not already configured, to eliminate `metadataBase` fallback.
- Consider route-specific bundle reporting in CI once a stable analyzer is available.

## 12. Limitations

- No Lighthouse package or Lighthouse browser audit was available as part of the repository toolchain, and no Lighthouse score is claimed.
- No production deployment URL was tested; browser results came from local development.
- No before/after Core Web Vitals lab trace was available.
- No real contact email was sent.
- Gmail SMTP credentials and `.env` were not inspected or modified.
