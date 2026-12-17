// Generates responsive WebP + JPG fallbacks from the original PNGs in ../assets/images.
// Originals are never modified. Output: public/assets/images/<name>-<width>.(webp|jpg)
import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(root, '../../assets/images');
const OUT = path.resolve(root, '../public/assets/images');
const WIDTHS = [640, 1024, 1600];

await mkdir(OUT, { recursive: true });
const files = (await readdir(SRC)).filter((f) => f.endsWith('.png'));

for (const file of files) {
  const name = file.replace(/\.png$/, '');
  const input = sharp(path.join(SRC, file));
  const { width: srcWidth = 1600 } = await input.metadata();

  for (const width of WIDTHS) {
    const w = Math.min(width, srcWidth);
    await input.clone().resize({ width: w }).webp({ quality: 78, effort: 5 }).toFile(path.join(OUT, `${name}-${width}.webp`));
  }
  await input.clone().resize({ width: Math.min(1600, srcWidth) }).jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(OUT, `${name}-1600.jpg`));
  console.log(`✓ ${name}`);
}

// Open Graph preview (1200×630)
await sharp(path.join(SRC, 'hero-lab-reception.png'))
  .resize({ width: 1200, height: 630, fit: 'cover', position: 'right' })
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(path.resolve(root, '../public/og-image.jpg'));
console.log('✓ og-image.jpg');
