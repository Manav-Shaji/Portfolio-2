import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getProfileImage } from './profileImage';
import { getProjectImage, slugify } from './projectImages';

const projectImageExtensions = ['webp', 'avif', 'jpg', 'jpeg', 'png'] as const;
const profileImageExtensions = ['webp', 'avif', 'jpg', 'jpeg', 'png'] as const;

describe('local image detection', () => {
  let fixtureRoot: string;
  let publicDirectory: string;
  let projectImageBase: string;

  beforeEach(() => {
    fixtureRoot = mkdtempSync(join(tmpdir(), 'portfolio-image-detection-'));
    publicDirectory = join(fixtureRoot, 'public');
    const projectsDirectory = join(publicDirectory, 'projects');
    projectImageBase = join(projectsDirectory, 'image-order-fixture');
    mkdirSync(projectsDirectory, { recursive: true });
    vi.spyOn(process, 'cwd').mockReturnValue(fixtureRoot);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    rmSync(fixtureRoot, { recursive: true, force: true });
  });

  it('normalizes project names into lowercase hyphenated slugs', () => {
    expect(slugify('  UrbanLedger: Budget & Bills!  ')).toBe(
      'urbanledger-budget-bills',
    );
  });

  it('prefers the first supported project image extension', () => {
    for (const extension of projectImageExtensions) {
      writeFileSync(`${projectImageBase}.${extension}`, 'fixture');
    }

    expect(getProjectImage('Image Order Fixture')).toBe(
      '/projects/image-order-fixture.webp',
    );
  });

  it('returns null when no project image is available', () => {
    expect(getProjectImage('Missing Image Fixture')).toBeNull();
  });

  it('prefers the first supported profile image extension', () => {
    for (const extension of profileImageExtensions) {
      writeFileSync(join(publicDirectory, `profile.${extension}`), 'fixture');
    }

    expect(getProfileImage()).toBe('/profile.webp');
  });

  it('returns null when no profile image is available', () => {
    expect(getProfileImage()).toBeNull();
  });
});
