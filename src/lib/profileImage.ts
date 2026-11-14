import { existsSync } from 'node:fs';
import { join } from 'node:path';

const imageExtensions = ['webp', 'avif', 'jpg', 'jpeg', 'png'] as const;

export function getProfileImage(): string | null {
  for (const extension of imageExtensions) {
    const imagePath = join(process.cwd(), 'public', `profile.${extension}`);

    if (existsSync(imagePath)) {
      return `/profile.${extension}`;
    }
  }

  return null;
}
