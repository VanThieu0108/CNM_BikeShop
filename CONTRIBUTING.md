# Contributing

## Branches and pull requests

- Tạo nhánh `feature/<ten-ngan>` từ `develop` cho từng phần việc.
- Mở PR từ `feature/*` vào `develop`.
- Nhóm trưởng mở PR từ `develop` vào `main` khi tích hợp đã ổn định.
- Không push trực tiếp vào `main` hoặc `develop`.
- PR cần nêu phạm vi, migration/API ảnh hưởng, cách chạy và kết quả kiểm tra;
  nhờ ít nhất một thành viên review trước khi merge.

## Commit

Viết subject ngắn, ở thể mệnh lệnh, một commit tập trung vào một thay đổi logic.
Ví dụ: `Add order inventory migrations` hoặc `Wire Sanctum login flow`.

## Backend conventions

- Controller nằm trong `app/Http/Controllers/Api/<Module>/` và giữ mỏng.
- Validation nằm trong `app/Http/Requests/<Module>/`.
- Quy tắc nghiệp vụ nằm trong `app/Services/<Module>/`.
- Route module nằm trong `routes/modules/<module>.php`.
- Trả API qua envelope chuẩn; endpoint chưa làm dùng HTTP 501 và ghi `meta.owner`.
- Giữ trạng thái đơn trong phạm vi docs; thay tồn kho trong transaction có row lock.
- Dùng integer VND cho giá và số tiền Stripe; kiểm webhook signature trước xử lý.
- Thêm migration và Eloquent relation cùng một PR khi bổ sung dữ liệu.

## Frontend conventions

- Feature có `pages/`, `components/`, `api.js`, `hooks.js`, `index.js`.
- Route và feature khác chỉ import public exports qua `features/<module>/index.js`.
- Import nội bộ của cùng feature có thể đi trực tiếp tới file trong feature.
- Axios dùng instance `src/lib/axios.js`; không tạo instance riêng trong feature.
- Dùng `formatVnd` và `formatDate` từ `src/utils/` cho hiển thị chung.
- Layout, route guard, provider và component dùng chung đặt ngoài `features/`.

## Local verification

Theo README để chạy Compose, migrate và seed. Trước khi mở PR, tối thiểu kiểm
tra các lệnh liên quan trong README; ghi rõ nếu cần credentials ngoài hoặc dịch
vụ Docker chưa chạy.
