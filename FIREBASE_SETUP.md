# FIREBASE_SETUP.md — Thiết lập Backend Firebase cho BẾP NHÀ

## 1. Tạo dự án Firebase

1. Truy cập [Firebase Console](https://console.firebase.google.com/) và tạo dự án mới (ví dụ: `bep-nha-prod`).
2. Bật các dịch vụ sau:
   - **Authentication** → Sign-in method → Bật **Email/Password** (KHÔNG bật đăng ký công khai trên giao diện admin).
   - **Cloud Firestore** → Tạo database ở chế độ **Production mode**, chọn khu vực `asia-southeast1` (Singapore).
   - **Firebase Storage** → Khởi tạo bucket mặc định.
   - **Cloud Functions** → Nâng cấp gói **Blaze** (Pay-as-you-go) để triển khai Cloud Functions v2.
   - **App Check** → Đăng ký Web App với **reCAPTCHA v3** để chống spam/bot.

## 2. Cấu hình biến môi trường Frontend

Sao chép `.env.example` thành `.env.local`:

```bash
cp .env.example .env.local
```

Điền đầy đủ giá trị từ **Project Settings → Your apps → Web App**:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_FIREBASE_APPCHECK_SITE_KEY=...
VITE_USE_FIREBASE_EMULATORS=false
```

Sao chép `.firebaserc.example` thành `.firebaserc` và thay `your-bepnha-firebase-project-id` bằng Project ID thật của bạn.

## 3. Tạo tài khoản Quản trị viên đầu tiên

Hệ thống **không cho phép tự đăng ký quản trị công khai** và **không hardcode mật khẩu**.

1. Trong **Firebase Console → Authentication → Users**, tạo tài khoản Email/Password cho chủ quán.
2. Sao chép **User UID** vừa tạo.
3. Trong **Cloud Firestore**, tạo collection `admins` với Document ID chính là `UID` đó:
   ```json
   {
     "uid": "<USER_UID>",
     "email": "chuquan@bepnha.vn",
     "role": "owner",
     "createdAt": "2026-12-25T10:00:00.000Z"
   }
   ```
4. Đăng nhập tại `/admin/login`. Ở trang **Tổng quan**, nhấn **Khởi tạo thực đơn chuẩn BẾP NHÀ** để nạp tự động 9 sản phẩm và 4 danh mục chính thức vào Firestore.

## 4. Kiểm thử Security Rules bằng Firebase Emulator Suite

Yêu cầu cài Java JDK 17+ và Firebase CLI (`npm install -g firebase-tools`):

```bash
npm run test:rules
```

Bộ test tại `tests/rules/firestore.rules.test.ts` kiểm tra:
- Khách vãng lai chỉ đọc được sản phẩm `isVisible == true`, không sửa được giá.
- Khách vãng lai không thể đọc danh sách `orders` hoặc ghi trực tiếp vào `orders`.
- Chỉ tài khoản trong `admins/{uid}` mới đọc được đơn hàng và quản lý sản phẩm.
- Không ai có thể tự ghi vào collection `admins` từ client.
