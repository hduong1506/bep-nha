import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const ensureDir = (dir) => fs.mkdirSync(dir, { recursive: true });

async function run() {
  ensureDir(path.join(root, 'public', 'icons'));
  ensureDir(path.join(root, 'public', 'brand'));
  ensureDir(path.join(root, 'src-tauri', 'icons'));

  const logoMarkSvg = fs.readFileSync(path.join(root, 'public', 'brand', 'logo-mark.svg'));
  const logoSquareSvg = fs.readFileSync(path.join(root, 'public', 'brand', 'logo-square.svg'));
  const logoHorizSvg = fs.readFileSync(path.join(root, 'public', 'brand', 'logo-horizontal.svg'));

  // Brand PNG exports (high resolution for web, apps, and packaging)
  await sharp(logoSquareSvg).resize(1024, 1024).png().toFile(path.join(root, 'public', 'brand', 'logo-square.png'));
  await sharp(logoHorizSvg).resize(1380, 336).png().toFile(path.join(root, 'public', 'brand', 'logo-horizontal.png'));
  await sharp(logoMarkSvg).resize(512, 512).png().toFile(path.join(root, 'public', 'brand', 'logo-mark.png'));

  // PWA & iOS icons
  await sharp(logoMarkSvg).resize(180, 180).png().toFile(path.join(root, 'public', 'icons', 'apple-touch-icon.png'));
  await sharp(logoMarkSvg).resize(192, 192).png().toFile(path.join(root, 'public', 'icons', 'icon-192.png'));
  await sharp(logoMarkSvg).resize(512, 512).png().toFile(path.join(root, 'public', 'icons', 'icon-512.png'));

  // Maskable icon with safe padding on cream background
  const inner = await sharp(logoMarkSvg).resize(384, 384).png().toBuffer();
  await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: { r: 255, g: 248, b: 239, alpha: 1 }
    }
  })
    .composite([{ input: inner, gravity: 'center' }])
    .png()
    .toFile(path.join(root, 'public', 'icons', 'icon-512-maskable.png'));

  // Tauri macOS/Desktop base icon
  await sharp(logoMarkSvg).resize(512, 512).png().toFile(path.join(root, 'src-tauri', 'icons', 'icon.png'));
  await sharp(logoMarkSvg).resize(128, 128).png().toFile(path.join(root, 'src-tauri', 'icons', '128x128.png'));
  await sharp(logoMarkSvg).resize(32, 32).png().toFile(path.join(root, 'src-tauri', 'icons', '32x32.png'));

  console.log('Generated all BẾP NHÀ PNG brand & app icons successfully.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
