# IOS_BUILD.md — Cài đặt & Đóng gói Ứng dụng iOS cho BẾP NHÀ

BẾP NHÀ hỗ trợ iPhone và iPad theo hai hình thức chính thức:

## Hình thức A — Progressive Web App (PWA) (Hoạt động ngay)

1. Mở website BẾP NHÀ bằng **Safari** trên iPhone hoặc iPad.
2. Nhấn biểu tượng **Chia sẻ (Share)** → chọn **Thêm vào MH chính (Add to Home Screen)**.
3. Ứng dụng hiển thị icon riêng (`/icons/apple-touch-icon.png`), chạy toàn màn hình (`apple-mobile-web-app-capable`), hỗ trợ safe-area và kết nối Firebase an toàn qua HTTPS.

> **Lưu ý về `.mobileconfig`:** Hệ thống KHÔNG sử dụng tệp `.mobileconfig` làm trình cài đặt ứng dụng iOS.

## Hình thức B — Ứng dụng Native bằng Capacitor (Xcode)

### 1. Yêu cầu môi trường

- Máy tính macOS với **Xcode 15+**
- **CocoaPods** (`sudo gem install cocoapods`)
- Tài khoản **Apple Developer Program** để ký và phân phối qua TestFlight / App Store

### 2. Đồng bộ dự án iOS

```bash
npm run cap:sync
npx cap open ios
```

### 3. Cấu hình Firebase & Push Notifications (tùy chọn)

1. Trong **Firebase Console**, thêm ứng dụng iOS với Bundle ID `vn.bepnha.app`.
2. Tải `GoogleService-Info.plist` và kéo vào target `App` trong Xcode (đã nằm trong `.gitignore`).
3. Nếu bật thông báo đẩy (FCM), bật capability **Push Notifications** & **Background Modes → Remote notifications** trong Xcode và tải APNs Auth Key (`.p8`) lên Firebase Console.

### 4. Build, Ký ứng dụng & Phân phối (TestFlight / App Store)

1. Trong Xcode, chọn target `App` → tab **Signing & Capabilities** → chọn Team và Bundle Identifier `vn.bepnha.app`.
2. Chọn thiết bị đích **Any iOS Device (arm64)**.
3. Chọn **Product → Archive**.
4. Trong Organizer, chọn **Distribute App → App Store Connect** để tải lên TestFlight và gửi duyệt App Store.
5. Khi đã có liên kết TestFlight hoặc App Store chính thức, cập nhật vào Firestore `settings/releases` để hiển thị trên `/download`.
