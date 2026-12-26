import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const ensureDir = (dir) => fs.mkdirSync(dir, { recursive: true });

async function run() {
  ensureDir(path.join(root, 'public', 'icons'));
  ensureDir(path.join(root, 'public', 'brand'));
  ensureDir(path.join(root, 'src-tauri', 'icons'));

  const emblemPath = path.join(root, 'public', 'brand', 'logo-emblem.jpg');
  const avatarPath = path.join(root, 'public', 'brand', 'logo-avatar.jpg');

  // Rounded-square mask for crisp app/header icon mark
  const mask512 = Buffer.from(
    `<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="512" height="512" rx="108" fill="#fff"/></svg>`
  );

  // High-res brand PNG exports
  await sharp(avatarPath).resize(1024, 1024).png().toFile(path.join(root, 'public', 'brand', 'logo-square.png'));
  await sharp(emblemPath)
    .resize(512, 512)
    .composite([{ input: mask512, blend: 'dest-in' }])
    .png()
    .toFile(path.join(root, 'public', 'brand', 'logo-mark.png'));

  // PWA & iOS icons (iOS applies its own corner mask, so square full-bleed dark cocoa looks flawless)
  await sharp(emblemPath).resize(180, 180).png().toFile(path.join(root, 'public', 'icons', 'apple-touch-icon.png'));
  await sharp(emblemPath).resize(192, 192).png().toFile(path.join(root, 'public', 'icons', 'icon-192.png'));
  await sharp(emblemPath).resize(512, 512).png().toFile(path.join(root, 'public', 'icons', 'icon-512.png'));
  await sharp(emblemPath).resize(512, 512).png().toFile(path.join(root, 'public', 'icons', 'icon-512-maskable.png'));
  await sharp(emblemPath).resize(64, 64).png().toFile(path.join(root, 'public', 'favicon.png'));

  // Tauri macOS/Desktop icons
  await sharp(emblemPath)
    .resize(512, 512)
    .composite([{ input: mask512, blend: 'dest-in' }])
    .png()
    .toFile(path.join(root, 'src-tauri', 'icons', 'icon.png'));
  await sharp(path.join(root, 'src-tauri', 'icons', 'icon.png'))
    .resize(128, 128)
    .png()
    .toFile(path.join(root, 'src-tauri', 'icons', '128x128.png'));
  await sharp(path.join(root, 'src-tauri', 'icons', 'icon.png'))
    .resize(32, 32)
    .png()
    .toFile(path.join(root, 'src-tauri', 'icons', '32x32.png'));

  console.log('Generated all luxury BẾP NHÀ PNG brand & app icons successfully.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
