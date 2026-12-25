# BẾP NHÀ – Digital Ecosystem

> **“Một chút ngọt ngào, một chút thân quen.”**  
> **BẾP NHÀ – Tiệm bánh & đồ ăn vặt**  
> Địa chỉ: Mầm non cũ, Thôn Càng Nộc, Xã Yên Nguyên, Tỉnh Tuyên Quang  
> Hotline: `0359478877`  
> *(Một sản phẩm thuộc hệ sinh thái HD-STUDIO)*

---

## Tổng quan kiến trúc

**Một thương hiệu — Một hệ thống — Nhiều nền tảng.**

Hệ sinh thái số BẾP NHÀ sử dụng chung một backend **Firebase** duy nhất cho Website khách hàng, Cổng Quản trị (`/admin`), Progressive Web App (PWA), ứng dụng Android (Capacitor), ứng dụng iOS (PWA & Capacitor Xcode project) và ứng dụng macOS (Tauri).

### Công nghệ sử dụng

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Framer Motion, Lucide React
- **PWA:** `vite-plugin-pwa` (Workbox Service Worker, Manifest, Offline fallback, loại trừ dữ liệu nhạy cảm Firestore/Auth khỏi SW cache)
- **Backend:** Firebase Authentication, Cloud Firestore, Firebase Storage, Firebase Cloud Functions v2 (`asia-southeast1`), Firebase App Check, Firebase Hosting
- **Mobile Native:** Capacitor (`vn.bepnha.app`) — Android Gradle project & iOS Xcode project
- **Desktop macOS:** Tauri v2 (`vn.bepnha.desktop`)

---

## Cấu trúc thư mục

```text
BEPNHA/
├── public/
│   ├── brand/            # Logo SVG & PNG (ngang, vuông, mark, bản nền tối)
│   ├── icons/            # PWA & Apple Touch Icons (180, 192, 512, maskable)
│   ├── images/           # Ảnh sản phẩm & hero thực tế / minh họa chuẩn món
│   ├── offline.html      # Trang ngoại tuyến PWA
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── components/       # Navbar, Footer, CartDrawer, ProductCard, PwaStatusBar
│   ├── context/          # StoreContext, CartContext, AuthContext
│   ├── data/             # Dữ liệu chuẩn thực đơn & cấu hình mặc định BẾP NHÀ
│   ├── lib/              # Firebase SDK init, formatters, Capacitor native bridge
│   ├── pages/            # Home, Menu, ProductDetail, Checkout, OrderTracking, DownloadCenter
│   │   └── admin/        # AdminLogin, AdminLayout, Dashboard, Orders, Products, Settings
│   └── services/         # Firestore/Functions/Storage service layer
├── functions/            # Firebase Cloud Functions v2 (createOrder, lookupOrder, updateOrderStatus, verifyAdmin, seedInitialData)
├── tests/                # Unit tests & Firestore Security Rules tests (Emulator Suite)
├── android/              # Dự án Capacitor Android (vn.bepnha.app)
├── ios/                  # Dự án Capacitor iOS (Xcode)
├── src-tauri/            # Dự án Tauri Desktop cho macOS
├── firestore.rules       # Quy tắc bảo mật Firestore
├── storage.rules         # Quy tắc bảo mật Firebase Storage
└── firebase.json         # Cấu hình Hosting, Functions, Firestore, Storage, Emulators
```

---

## Khởi chạy nhanh (Local Development)

1. Cài đặt dependencies:
   ```bash
   npm install
   npm --prefix functions install
   ```
2. Sao chép `.env.example` thành `.env.local` và điền cấu hình Firebase (xem `FIREBASE_SETUP.md`).
3. Chạy giao diện phát triển:
   ```bash
   npm run dev
   ```
4. Build production & kiểm thử:
   ```bash
   npm run build
   npm run functions:build
   npm test
   ```

---

## Tài liệu chi tiết

- [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) — Thiết lập dự án Firebase, Auth, Firestore, Storage, Functions & App Check
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Triển khai production lên Firebase Hosting & Functions
- [ADMIN_GUIDE.md](./ADMIN_GUIDE.md) — Hướng dẫn vận hành trang quản trị `/admin`
- [ANDROID_BUILD.md](./ANDROID_BUILD.md) — Hướng dẫn build APK debug, APK release đã ký & AAB Google Play
- [IOS_BUILD.md](./IOS_BUILD.md) — Hướng dẫn cài PWA trên iOS & build/ký IPA trên Xcode
- [MACOS_BUILD.md](./MACOS_BUILD.md) — Hướng dẫn build, ký & notarize `.dmg` cho macOS bằng Tauri
