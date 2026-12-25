# ANDROID_BUILD.md — Đóng gói Ứng dụng Android (APK & AAB) cho BẾP NHÀ

- **Tên ứng dụng:** BẾP NHÀ
- **Package ID:** `vn.bepnha.app`
- **Công nghệ:** Capacitor Android + Firebase

## 1. Yêu cầu môi trường

- Node.js 20+
- Java JDK 17 (`JAVA_HOME`)
- Android Studio + Android SDK (API 34+, `ANDROID_HOME`)

> **Trạng thái môi trường build hiện tại:** Máy hiện tại chưa cài Android SDK / JDK, vì vậy mã nguồn dự án Android Capacitor (`android/`) được tạo đầy đủ để mở trực tiếp trong Android Studio và build APK/AAB trên máy có Android SDK. Không phát hành link APK giả trên `/download`.

## 2. Đồng bộ mã web sang dự án Android

```bash
npm run cap:sync
```

## 3. Tích hợp Firebase cho Android (tùy chọn Push Notifications / Analytics)

1. Trong **Firebase Console → Project Settings**, thêm ứng dụng Android với package `vn.bepnha.app`.
2. Tải tệp `google-services.json` và đặt vào `android/app/google-services.json` (tệp này đã được bỏ qua trong `.gitignore`).

## 4. Build APK Debug để kiểm thử

```bash
cd android
./gradlew assembleDebug
```

Tệp đầu ra: `android/app/build/outputs/apk/debug/app-debug.apk`.

## 5. Tạo Release Keystore & Build APK Release đã ký

> **Bảo mật:** KHÔNG commit tệp `.jks` / `.keystore` hoặc mật khẩu lên GitHub.

1. Tạo keystore chính thức:
   ```bash
   keytool -genkey -v -keystore bepnha-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias bepnha
   ```
2. Mở dự án `android/` bằng Android Studio → **Build → Generate Signed Bundle / APK**:
   - Chọn **APK** để xuất bản cài đặt trực tiếp (`app-release.apk`).
   - Chọn **Android App Bundle (AAB)** để nộp lên Google Play Console (`app-release.aab`).

## 6. Công bố APK lên Trung tâm tải ứng dụng (`/download`)

1. Tính mã băm SHA-256 của tệp APK đã ký:
   ```bash
   # PowerShell
   Get-FileHash app-release.apk -Algorithm SHA256
   ```
2. Tải tệp APK lên Firebase Storage thư mục `releases/android/bepnha-v1.0.0.apk`.
3. Vào `/admin/settings` → mục **Quản lý phát hành ứng dụng (Download Center)** → điền phiên bản, dung lượng, ngày phát hành, URL tải, SHA-256 và chuyển trạng thái sang **Đã phát hành**.
