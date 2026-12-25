import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const SITE_URL = process.env.SITE_URL || 'https://bep-nha-b81m.onrender.com';

const iconPath = path.join(root, 'public', 'icons', 'apple-touch-icon.png');
const iconBase64 = fs.readFileSync(iconPath).toString('base64');

// Strictly a clean, removable Apple Web Clip shortcut profile (no certificates, no VPN, no MDM)
const mobileconfig = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>PayloadContent</key>
  <array>
    <dict>
      <key>FullScreen</key>
      <true/>
      <key>Icon</key>
      <data>${iconBase64}</data>
      <key>IgnoreManifestScope</key>
      <false/>
      <key>IsRemovable</key>
      <true/>
      <key>Label</key>
      <string>BẾP NHÀ</string>
      <key>PayloadDescription</key>
      <string>Tạo lối tắt màn hình chính mở website BẾP NHÀ – Tiệm bánh &amp; đồ ăn vặt.</string>
      <key>PayloadDisplayName</key>
      <string>BẾP NHÀ (Web Clip)</string>
      <key>PayloadIdentifier</key>
      <string>vn.bepnha.webclip.shortcut</string>
      <key>PayloadType</key>
      <string>com.apple.webClip.managed</string>
      <key>PayloadUUID</key>
      <string>6D9E4A1B-7C3F-4E2A-9B8D-1F2A3C4D5E6F</string>
      <key>PayloadVersion</key>
      <integer>1</integer>
      <key>Precomposed</key>
      <true/>
      <key>URL</key>
      <string>${SITE_URL}</string>
    </dict>
  </array>
  <key>PayloadDescription</key>
  <string>Hồ sơ lối tắt Web Clip chính thức của BẾP NHÀ (Hệ sinh thái HD-STUDIO). Chỉ tạo biểu tượng mở nhanh website trên màn hình chính iPhone/iPad, không cài đặt chứng chỉ, VPN hay thay đổi cài đặt bảo mật.</string>
  <key>PayloadDisplayName</key>
  <string>BẾP NHÀ – Lối tắt màn hình chính</string>
  <key>PayloadIdentifier</key>
  <string>vn.bepnha.webclip.profile</string>
  <key>PayloadOrganization</key>
  <string>BẾP NHÀ (HD-STUDIO)</string>
  <key>PayloadRemovalDisallowed</key>
  <false/>
  <key>PayloadType</key>
  <string>Configuration</string>
  <key>PayloadUUID</key>
  <string>8A2F5C9D-4E1B-4A7C-8D3E-9F0A1B2C3D4E</string>
  <key>PayloadVersion</key>
  <integer>1</integer>
</dict>
</plist>
`;

const outDir = path.join(root, 'public', 'downloads');
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, 'bep-nha-webclip.mobileconfig');
fs.writeFileSync(outPath, mobileconfig, 'utf8');

const sha256 = crypto.createHash('sha256').update(mobileconfig, 'utf8').digest('hex');
const sizeKb = (Buffer.byteLength(mobileconfig, 'utf8') / 1024).toFixed(1);
console.log(`Generated ${outPath} (${sizeKb} KB)\nSHA-256: ${sha256}`);
