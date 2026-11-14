import { existsSync } from 'node:fs';
import { join } from 'node:path';

const imageExtensions = ['webp', 'avif', 'jpg', 'jpeg', 'png'] as const;

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getProjectImage(name: string): string | null {
  const slug = slugify(name);

  for (const extension of imageExtensions) {
    const imagePath = join(
      process.cwd(),
      'public',
      'projects',
      `${slug}.${extension}`,
    );

    if (existsSync(imagePath)) {
      return `/projects/${slug}.${extension}`;
    }
  }

  return null;
}
