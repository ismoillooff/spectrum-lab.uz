// Generates the favicon / app icons / logo mark from the brand drop in ../assets/brand.
// The original is never modified. Run: npm run icons
//
// Cleanup: the source PNG has faint alpha speckles around the edges, so only the large
// connected shapes (the drop) are kept, plus a small anti-aliasing margin around them.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(root, '../../assets/brand/spectrum-drop.png');
const PUBLIC = path.resolve(root, '../public');
const OUT = path.join(PUBLIC, 'icons');

async function cleanDrop() {
  const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const N = W * H;
  const solid = new Uint8Array(N);
  for (let i = 0; i < N; i++) solid[i] = data[i * 4 + 3] >= 128 ? 1 : 0;

  // Connected components (4-neighbour) of the solid mask; keep the big ones.
  const label = new Int32Array(N);
  const sizes = [0];
  const stack = [];
  for (let s = 0; s < N; s++) {
    if (!solid[s] || label[s]) continue;
    const id = sizes.length;
    let size = 0;
    label[s] = id;
    stack.push(s);
    while (stack.length) {
      const p = stack.pop();
      size++;
      const x = p % W;
      for (const q of [p - W, p + W, x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1]) {
        if (q >= 0 && q < N && solid[q] && !label[q]) {
          label[q] = id;
          stack.push(q);
        }
      }
    }
    sizes.push(size);
  }
  const total = sizes.reduce((a, b) => a + b, 0);
  const keep = new Uint8Array(N);
  for (let i = 0; i < N; i++) keep[i] = label[i] && sizes[label[i]] >= total * 0.01 ? 1 : 0;

  // Dilate by 3px so the soft anti-aliased edge of the drop survives.
  let mask = keep;
  for (let r = 0; r < 3; r++) {
    const next = mask.slice();
    for (let i = 0; i < N; i++) {
      if (mask[i]) continue;
      const x = i % W;
      if ((i >= W && mask[i - W]) || (i < N - W && mask[i + W]) || (x > 0 && mask[i - 1]) || (x < W - 1 && mask[i + 1])) next[i] = 1;
    }
    mask = next;
  }

  const out = Buffer.from(data);
  for (let i = 0; i < N; i++) {
    const o = i * 4;
    const nearBlack = out[o] + out[o + 1] + out[o + 2] < 60;
    if (!mask[i] || nearBlack) out[o + 3] = 0;
    else if (keep[i] && out[o + 3] >= 230) out[o + 3] = 255;
  }
  return sharp(out, { raw: { width: W, height: H, channels: 4 } }).trim().png().toBuffer();
}

/** Drop centred on a square canvas; `fill` = share of the side the drop's height takes. */
async function square(drop, size, { fill = 0.92, background = { r: 0, g: 0, b: 0, alpha: 0 } } = {}) {
  const inner = Math.round(size * fill);
  const resized = await sharp(drop).resize(inner, inner, { fit: 'inside', kernel: 'lanczos3' }).toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: resized, gravity: 'center' }])
    .png({ compressionLevel: 9 });
}

/** Minimal .ico with embedded PNG images (supported by every current browser). */
function ico(pngs) {
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach(({ size, buf }, i) => {
    const e = 6 + i * 16;
    header.writeUInt8(size >= 256 ? 0 : size, e);
    header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(buf.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += buf.length;
  });
  return Buffer.concat([header, ...pngs.map((p) => p.buf)]);
}

await mkdir(OUT, { recursive: true });
const drop = await cleanDrop();
const white = { r: 255, g: 255, b: 255, alpha: 1 };

const icoPngs = [];
for (const size of [16, 32, 48]) icoPngs.push({ size, buf: await (await square(drop, size, { fill: 0.96 })).toBuffer() });
await writeFile(path.join(PUBLIC, 'favicon.ico'), ico(icoPngs));
await writeFile(path.join(OUT, 'favicon-32.png'), icoPngs[1].buf);

await (await square(drop, 192)).toFile(path.join(OUT, 'icon-192.png'));
await (await square(drop, 512)).toFile(path.join(OUT, 'icon-512.png'));
// iOS home screen: no transparency → white tile.
await (await square(drop, 180, { fill: 0.76, background: white })).toFile(path.join(OUT, 'apple-touch-icon.png'));
// Android adaptive icons crop to a circle → keep the drop inside the 80% safe zone.
await (await square(drop, 512, { fill: 0.62, background: white })).toFile(path.join(OUT, 'maskable-512.png'));

// Navbar / footer logo mark (rendered at 36px → 1x, 2x, 3x).
for (const size of [36, 72, 108]) {
  const img = await square(drop, size, { fill: 1 });
  await img.webp({ quality: 92, alphaQuality: 100, effort: 6 }).toFile(path.join(OUT, `logo-mark-${size}.webp`));
}

console.log('✓ icons written to public/icons + public/favicon.ico');
