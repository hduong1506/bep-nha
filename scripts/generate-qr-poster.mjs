import path from 'node:path';
import sharp from 'sharp';
import QRCode from 'qrcode';

const root = process.cwd();
const SITE_URL = process.env.SITE_URL || 'https://bep-nha-b81m.onrender.com';

async function run() {
  const hdLogoPath = path.join(root, 'public', 'brand', 'hd-studio-logo.jpg');
  const hdMeta = await sharp(hdLogoPath).metadata();
  const w = hdMeta.width || 1280;
  const h = hdMeta.height || 720;

  // 1. Extract the FULL metallic "HD" monogram with generous horizontal margin so nothing clips
  const cropW = Math.round(w * 0.42);
  const cropH = Math.round(h * 0.46);
  const left = Math.round((w - cropW) / 2);
  const top = Math.round(h * 0.16);

  const hdInner = await sharp(hdLogoPath)
    .extract({ left, top, width: cropW, height: cropH })
    .resize(212, 212, { fit: 'contain', background: { r: 12, g: 19, b: 29, alpha: 1 } })
    .png()
    .toBuffer();

  // Apply crisp rounded-square mask so it looks like a polished studio app emblem
  const roundedMask = Buffer.from(
    `<svg width="256" height="256" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="256" height="256" rx="52" fill="#fff"/></svg>`
  );

  const hdMarkBuffer = await sharp({
    create: {
      width: 256,
      height: 256,
      channels: 4,
      background: { r: 12, g: 19, b: 29, alpha: 1 }
    }
  })
    .composite([
      { input: hdInner, gravity: 'center' },
      { input: roundedMask, blend: 'dest-in' }
    ])
    .png()
    .toBuffer();

  await sharp(hdMarkBuffer).toFile(path.join(root, 'public', 'brand', 'hd-studio-mark.png'));

  // 2. Generate high-contrast scannable QR code for the exact Render URL
  const qrBuffer = await QRCode.toBuffer(SITE_URL, {
    type: 'png',
    width: 540,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#38251D',
      light: '#FFFFFF'
    }
  });

  const bepNhaMark = await sharp(path.join(root, 'public', 'brand', 'logo-mark.svg'))
    .resize(110, 110)
    .png()
    .toBuffer();

  const hdBadge = await sharp(hdMarkBuffer).resize(48, 48).png().toBuffer();

  const displayHost = SITE_URL.replace(/^https?:\/\//, '');

  const posterSvg = Buffer.from(`
  <svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
    <rect width="1080" height="1350" fill="#FFF8EF"/>
    <rect x="34" y="34" width="1012" height="1282" rx="36" fill="none" stroke="#EAD8C0" stroke-width="4"/>
    <rect x="48" y="48" width="984" height="1254" rx="28" fill="none" stroke="#A96535" stroke-opacity="0.25" stroke-width="1.5"/>

    <!-- Top Dark Cocoa Header Band -->
    <rect x="48" y="48" width="984" height="270" rx="28" fill="#38251D"/>
    <rect x="48" y="250" width="984" height="68" fill="#38251D"/>

    <text x="540" y="218" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="64" font-weight="700" fill="#FFF8EF">BẾP NHÀ</text>
    <text x="540" y="262" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="600" letter-spacing="5" fill="#F5DDAA">TIỆM BÁNH &amp; ĐỒ ĂN VẶT</text>
    <text x="540" y="298" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="20" fill="#E99A69">“Một chút ngọt ngào, một chút thân quen.”</text>

    <text x="540" y="388" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="28" font-weight="700" fill="#38251D">QUÉT MÃ QR ĐỂ XEM THỰC ĐƠN &amp; ĐẶT MÓN</text>
    <text x="540" y="424" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="20" fill="#6E5549">Bánh chuối • Bánh gối • Áp chao • Bánh khoai • Đồ nướng • Quẩy giòn</text>

    <!-- QR White Card -->
    <rect x="230" y="458" width="620" height="620" rx="32" fill="#FFFFFF" stroke="#EAD8C0" stroke-width="4"/>
    <path d="M254 510 V482 H282" fill="none" stroke="#A96535" stroke-width="6" stroke-linecap="round"/>
    <path d="M826 510 V482 H798" fill="none" stroke="#A96535" stroke-width="6" stroke-linecap="round"/>
    <path d="M254 1026 V1054 H282" fill="none" stroke="#A96535" stroke-width="6" stroke-linecap="round"/>
    <path d="M826 1026 V1054 H798" fill="none" stroke="#A96535" stroke-width="6" stroke-linecap="round"/>

    <!-- Website URL Pill -->
    <rect x="250" y="1102" width="580" height="48" rx="24" fill="#F5DDAA" fill-opacity="0.65"/>
    <text x="540" y="1133" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="21" font-weight="700" fill="#38251D">${displayHost}</text>

    <!-- Contact Info -->
    <text x="540" y="1190" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="700" fill="#A96535">Hotline: 0359478877</text>
    <text x="540" y="1222" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="18" fill="#6E5549">Mầm non cũ, Thôn Càng Nộc, Xã Yên Nguyên, Tỉnh Tuyên Quang</text>

    <!-- Bottom HD-STUDIO Ecosystem Strip -->
    <line x1="120" y1="1240" x2="960" y2="1240" stroke="#EAD8C0" stroke-width="2"/>
    <text x="572" y="1282" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="16" font-weight="700" letter-spacing="2.8" fill="#38251D">SẢN PHẨM THUỘC HỆ SINH THÁI HD-STUDIO</text>
  </svg>
  `);

  const outPath = path.join(root, 'public', 'brand', 'bepnha-qr-poster.png');
  await sharp(posterSvg)
    .composite([
      { input: bepNhaMark, left: 485, top: 64 },
      { input: qrBuffer, left: 270, top: 498 },
      { input: hdBadge, left: 224, top: 1250 }
    ])
    .png()
    .toFile(outPath);

  console.log(`Updated HD-STUDIO mark & QR poster (${SITE_URL})`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
