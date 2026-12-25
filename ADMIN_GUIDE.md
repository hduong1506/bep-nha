# ADMIN_GUIDE.md — Hướng dẫn Quản trị Cửa hàng BẾP NHÀ

## 1. Đăng nhập trang quản trị

- Truy cập đường dẫn `/admin`.
- Đăng nhập bằng **Email** và **Mật khẩu** đã được cấp quyền trong Firebase Authentication và Firestore collection `admins/{uid}`.
- Hệ thống tự động xác thực quyền phía server thông qua Cloud Function `verifyAdmin`.

## 2. Tổng quan (Dashboard)

Hiển thị các chỉ số thực tế trực tiếp từ Firestore:
- Tổng đơn hàng, đơn chờ xác nhận, đơn hoàn thành.
- Doanh thu tính riêng trên các đơn **Hoàn thành**.
- Số lượng sản phẩm đang kinh doanh và sản phẩm tạm hết hàng.
- Biểu đồ doanh thu 7 ngày gần nhất.
- Khi mới thiết lập dự án lần đầu (chưa có sản phẩm nào trên Firestore), nhấn nút **Khởi tạo thực đơn chuẩn BẾP NHÀ** để nạp tự động 9 món chính thức.

## 3. Quản lý đơn hàng (`/admin/orders`)

- Tự động cập nhật đơn mới theo thời gian thực và hiển thị cảnh báo số đơn chờ xác nhận ở thanh trên.
- Tìm kiếm theo mã đơn (`BN-...`), tên khách hoặc số điện thoại; lọc theo từng trạng thái.
- Nhấn **Xem & xử lý** để xem chi tiết món, gọi trực tiếp cho khách hàng, nhập ghi chú và cập nhật trạng thái:
  1. `Chờ xác nhận`
  2. `Đã xác nhận`
  3. `Đang chuẩn bị`
  4. `Sẵn sàng nhận hàng / Đang giao`
  5. `Hoàn thành` hoặc `Đã hủy`
- Mọi lần đổi trạng thái đều đi qua Cloud Function `updateOrderStatus` và được ghi lại vào **Lịch sử trạng thái**.

## 4. Quản lý sản phẩm (`/admin/products`)

- Thêm mới, chỉnh sửa, xóa sản phẩm.
- Bật/tắt nhanh **Còn hàng / Hết hàng** và **Đang hiện / Đang ẩn**.
- Tải ảnh sản phẩm trực tiếp lên Firebase Storage (tối đa 5MB, định dạng JPG/PNG/WebP/AVIF).
- Quản lý nhiều mức giá (ví dụ `30.000đ` / `50.000đ` cho các loại quẩy) hoặc đánh dấu **Liên hệ giá** (như Bánh sầu riêng).

## 5. Cài đặt cửa hàng & Download Center (`/admin/settings`)

- Cập nhật tên quán, số điện thoại, địa chỉ, giờ hoạt động, thông tin giao nhận, thông báo đầu trang, logo và ảnh banner.
- Quản lý trạng thái phát hành ứng dụng (`Đang chuẩn bị` / `Đã phát hành`), URL tải, dung lượng và mã kiểm tra SHA-256 hiển thị tại trang `/download`.
