# MACOS_BUILD.md — Đóng gói Ứng dụng macOS (DMG) cho BẾP NHÀ

- **Tên ứng dụng:** BẾP NHÀ
- **Identifier:** `vn.bepnha.desktop`
- **Công nghệ:** Tauri v2 (`src-tauri/`)

## 1. Yêu cầu môi trường

- Máy tính **macOS 12+** (việc đóng gói `.dmg` và ký số Apple bắt buộc thực hiện trên macOS)
- Xcode Command Line Tools (`xcode-select --install`)
- Rust toolchain (`rustup`) & Node.js 20+
- Tauri CLI: `npm install -D @tauri-apps/cli`

## 2. Chạy thử trên macOS

```bash
npm run tauri:dev
```

## 3. Build bản `.app` và `.dmg`

```bash
npm run tauri:build
```

Đầu ra mặc định:
- `src-tauri/target/release/bundle/macos/BẾP NHÀ.app`
- `src-tauri/target/release/bundle/dmg/BẾP NHÀ_1.0.0_aarch64.dmg` (hoặc `x64` / `universal`)

Để build bản Universal (hỗ trợ cả Apple Silicon và Intel):

```bash
rustup target add aarch64-apple-darwin x86_64-apple-darwin
npx tauri build --target universal-apple-darwin
```

## 4. Ký ứng dụng (Code Signing) & Apple Notarization

Trước khi phân phối công khai cho người dùng Mac, cần chứng chỉ **Developer ID Application** từ Apple Developer Program:

1. Thiết lập biến môi trường khi build:
   ```bash
   export APPLE_SIGNING_IDENTITY="Developer ID Application: <Ten To Chuc> (<TeamID>)"
   export APPLE_ID="email@example.com"
   export APPLE_PASSWORD="<app-specific-password>"
   export APPLE_TEAM_ID="<TeamID>"
   ```
2. Chạy `npx tauri build` — Tauri sẽ tự động ký và gửi notarize lên Apple.
3. Tính SHA-256:
   ```bash
   shasum -a 256 "BẾP NHÀ_1.0.0_universal.dmg"
   ```
4. Tải `.dmg` lên Firebase Storage và cập nhật metadata trên `/admin/settings` để mở nút tải trên `/download`.

> Trong thời gian chưa có bản `.dmg` đã ký, người dùng macOS có thể cài đặt ngay phiên bản **PWA** từ Safari (`File → Add to Dock`) hoặc Chrome.
