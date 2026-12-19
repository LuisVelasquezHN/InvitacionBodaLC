// Convierte las fotos de originales/ (jpg, png, webp...) a WebP para la web:
//   public/images/optimos/<nombre>.webp         (escritorio)
//   public/images/optimos/<nombre>-mobile.webp  (celular)
// Uso: deja las fotos nuevas en originales/ y ejecuta `npm run images`.
// Los originales no se modifican. Las que ya estén convertidas se omiten;
// usa `npm run images -- --force` para rehacerlas.
import sharp from 'sharp';
import { existsSync } from 'node:fs';
import { mkdir, readdir, stat } from 'node:fs/promises';
import { join, parse } from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE_DIR = fileURLToPath(new URL('../originales/', import.meta.url));
const OUTPUT_DIR = fileURLToPath(new URL('../public/images/optimos/', import.meta.url));

const VARIANTS = [
  { suffix: '', width: 1200, quality: 78 },
  { suffix: '-mobile', width: 828, quality: 72 },
];

const force = process.argv.includes('--force');
const kb = (bytes) => `${Math.round(bytes / 1024)} KB`;

await mkdir(OUTPUT_DIR, { recursive: true });
const files = (await readdir(SOURCE_DIR)).filter((f) => /\.(jpe?g|png|webp|avif|tiff?)$/i.test(f));

for (const file of files) {
  const source = join(SOURCE_DIR, file);
  const sizes = [];
  for (const { suffix, width, quality } of VARIANTS) {
    const output = join(OUTPUT_DIR, `${parse(file).name}${suffix}.webp`);
    if (existsSync(output) && !force) continue;
    const { size } = await sharp(source)
      .rotate() // respeta la orientación EXIF
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 6 })
      .toFile(output);
    sizes.push(`${width}px ${kb(size)}`);
  }
  console.log(
    sizes.length
      ? `✓ ${file} (${kb((await stat(source)).size)}) → ${sizes.join(' · ')}`
      : `– ${file}: ya convertida`
  );
}
