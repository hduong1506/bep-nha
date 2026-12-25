# DEPLOYMENT.md — Triển khai Production cho BẾP NHÀ

## 1. Điều kiện trước khi triển khai

- Đã hoàn tất cấu hình `.env.local` và `.firebaserc` theo `FIREBASE_SETUP.md`.
- Đã đăng nhập Firebase CLI:
  ```bash
  npm install -g firebase-tools
  firebase login
  ```
- Kiểm tra build và test pass 100%:
  ```bash
  npm run build
  npm run functions:build
  npm test
  ```

## 2. Triển khai Security Rules & Indexes trước

```bash
firebase deploy --only firestore:rules,firestore:indexes,storage
```

> **Lưu ý:** Tuyệt đối không sử dụng Test Mode trong production. Các rule tại `firestore.rules` và `storage.rules` đã chặn mọi truy cập trái phép.

## 3. Triển khai Cloud Functions

```bash
firebase deploy --only functions
```

Các hàm được triển khai tại khu vực `asia-southeast1`:
- `createOrder`: Xác thực dữ liệu, đọc giá sản phẩm từ Firestore, chống spam theo số điện thoại, sinh mã đơn `BN-YYMMDD-XXXX`.
- `lookupOrder`: Tra cứu đơn hàng khi khớp cả mã đơn và số điện thoại.
- `updateOrderStatus`: Cập nhật trạng thái đơn và lưu lịch sử (chỉ admin).
- `verifyAdmin`: Xác thực quyền quản trị phía server.
- `seedInitialData`: Nạp danh mục và 9 sản phẩm chuẩn BẾP NHÀ (chỉ admin).

## 4. Triển khai Website & PWA lên Firebase Hosting

```bash
npm run build
firebase deploy --only hosting
```

## 5. Gắn tên miền riêng (Custom Domain) & HTTPS

1. Mở **Firebase Console → Hosting → Add custom domain**.
2. Thêm bản ghi DNS (A / TXT) theo hướng dẫn của Firebase.
3. Firebase tự động cấp chứng chỉ SSL/HTTPS (cần thiết để PWA hoạt động đầy đủ).
4. Cập nhật `VITE_SITE_URL`, `public/robots.txt`, và `public/sitemap.xml` theo tên miền chính thức.
