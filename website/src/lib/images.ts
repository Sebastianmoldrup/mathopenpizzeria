// Look up photos in src/assets/images by file name (without extension),
// so JSON data files can say "image": "hero-pizza" instead of importing files.
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/images/*.{jpg,jpeg,png,webp,avif}',
  { eager: true },
);

const byName = new Map<string, ImageMetadata>(
  Object.entries(files).map(([path, mod]) => [
    path.split('/').pop()!.replace(/\.[^.]+$/, ''),
    mod.default,
  ]),
);

export function getImage(name: string): ImageMetadata {
  const img = byName.get(name);
  if (!img) {
    throw new Error(
      `Image "${name}" not found in src/assets/images. Available: ${[...byName.keys()].join(', ')}`,
    );
  }
  return img;
}
