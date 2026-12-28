# Ảnh danh mục xe đạp

Trang `/admin/categories` lấy ảnh tĩnh theo **slug đang lưu trong database**.
Không cần upload, sửa code hoặc thêm cột ảnh vào database.

1. Chuẩn bị ảnh kích thước khuyến nghị **1200 × 800px**, nội dung chính ở giữa.
2. Đặt ảnh vào `frontend/public/images/categories/`.
3. Đặt tên tệp trùng chính xác slug, chữ thường, không khoảng trắng.

Ví dụ danh mục có slug `mountain-bike` dùng `mountain-bike.webp`; slug
`xe-dap-dia-hinh` dùng `xe-dap-dia-hinh.webp`.

Các đường dẫn mẫu:

```text
/images/categories/mountain-bike.webp
/images/categories/road-bike.webp
/images/categories/kids-bike.webp
/images/categories/electric-bike.webp
/images/categories/city-bike.webp
```

Component ưu tiên **`.webp` → `.jpg` → `.png`**. Mỗi định dạng chỉ được thử một
lần; hết ảnh sẽ hiển thị biểu tượng xe đạp. Ảnh được cắt vừa khung bằng
`object-fit: cover`, giữ nguyên tỷ lệ gốc.

Thay ảnh bằng cách ghi đè tệp cùng tên rồi tải lại trang (Ctrl+F5 nếu trình
duyệt còn giữ cache). Nếu có nhiều định dạng cùng slug, tệp `.webp` được ưu
tiên; xóa phiên bản cũ nếu muốn dùng `.jpg` hoặc `.png`.

**Khi đổi slug danh mục, cần đổi tên tệp ảnh cho khớp.** Sau khi bổ sung ảnh,
build lại frontend nếu đang phục vụ bản production. Thư mục chưa có ảnh vẫn
hoạt động bình thường; không cần tải ảnh từ nguồn bên ngoài.
