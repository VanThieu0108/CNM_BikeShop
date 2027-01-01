# Báo cáo Trang 1 — Quản lý danh mục

Triển khai tại `/admin/categories`, nhánh `feature/category-management`.
Nhánh được tạo từ `main` đang có sẵn ở máy; không có nhánh `develop` cục bộ.
Không commit, push, merge hoặc tạo Pull Request.

## File tạo mới

Backend:

```text
backend/app/Http/Controllers/Api/Product/CategoryController.php
backend/app/Http/Requests/Product/CategoryRequest.php
backend/app/Http/Requests/Product/ListCategoryRequest.php
backend/app/Http/Requests/Product/SaveCategoryRequest.php
backend/app/Http/Requests/Product/UpdateCategoryStatusRequest.php
backend/app/Services/Product/CategoryService.php
backend/tests/Feature/CategoryManagementTest.php
```

Frontend:

```text
frontend/src/features/product/pages/AdminCategoryPage.jsx
frontend/src/features/product/category.css
frontend/src/features/product/utils/category.js
frontend/src/features/product/components/category/CategoryList.jsx
frontend/src/features/product/components/category/CategoryFilters.jsx
frontend/src/features/product/components/category/CategoryPagination.jsx
frontend/src/features/product/components/category/CategoryDetail.jsx
frontend/src/features/product/components/category/CategoryForm.jsx
frontend/src/features/product/components/category/CategoryImage.jsx
frontend/src/features/product/components/category/CategoryUI.jsx
frontend/public/images/categories/README.md
frontend/public/images/{categories,brands,products,banners,logos,backgrounds,placeholders}/.gitkeep
docs/category-management.md
```

## File chỉnh sửa

```text
backend/routes/modules/product.php
backend/phpunit.xml
backend/tests/TestCase.php
docker-compose.yml
frontend/index.html
frontend/src/styles.css
frontend/src/layouts/AdminLayout.jsx
frontend/src/routes/index.jsx
frontend/src/features/product/api.js
frontend/src/features/product/hooks.js
frontend/src/features/product/index.js
README.md
docs/api.md
docs/database.md
```

## Chức năng

- Giao diện Carbon Dark, nội dung tiếng Việt, Roboto và Font Awesome Free
  6.7.2; giữ AdminLayout và chỉ mở rộng container, áp dụng theme tại trang danh mục.
- Grid 60/40, danh sách chọn bằng chuột/bàn phím và panel xem/thêm/sửa tại chỗ.
  Nút thao tác cố định cuối panel; tablet/mobile chuyển một cột và cuộn tới
  chi tiết khi chọn/thêm.
- Tìm tên/slug debounce 400ms, xóa từ khóa, ba tab có thống kê toàn database,
  lọc gốc/con/cha, bốn cách sắp xếp, phân trang server 10/20/50 bản ghi.
- CRUD qua Axios dùng instance chung, cập nhật hai panel không tải lại trang.
  Sau khi lưu, lọc theo slug vừa lưu để giữ bản ghi trong tầm nhìn; nút đặt
  lại đưa về danh sách đầy đủ.
- Tự tạo slug tiếng Việt, giữ slug đã sửa tay; kiểm tra frontend/backend,
  lỗi tại trường, giữ form khi API thất bại và ngăn gửi lặp.
- Cha lấy từ endpoint không phân trang; loại chính mình và mọi hậu duệ khỏi
  lựa chọn. Backend kiểm tra lại trong transaction để ngăn vòng lặp.
- Switch trạng thái, modal xóa/bỏ thay đổi, cảnh báo đóng tab khi form chưa
  lưu, toast, skeleton, trạng thái rỗng/không kết quả/lỗi và thử lại.
- Modal dùng `<dialog>` với khóa focus, Escape và trả focus; có nhãn truy
  cập, focus rõ, hỗ trợ giảm chuyển động.

## REST API

Cả 8 endpoint dưới đây đã hoạt động; xem tham số và envelope trong
[api.md](api.md#category-management--đã-triển-khai).

```text
GET    /api/v1/categories
GET    /api/v1/admin/categories
GET    /api/v1/admin/categories/options
GET    /api/v1/admin/categories/{id}
POST   /api/v1/admin/categories
PUT    /api/v1/admin/categories/{id}
PATCH  /api/v1/admin/categories/{id}/status
DELETE /api/v1/admin/categories/{id}
```

## Hình ảnh

```text
frontend/public/images/
├── categories/     (.gitkeep, README.md)
├── brands/         (.gitkeep)
├── products/       (.gitkeep)
├── banners/        (.gitkeep)
├── logos/          (.gitkeep)
├── backgrounds/    (.gitkeep)
└── placeholders/   (.gitkeep)
```

Thêm ảnh **1200 × 800px**, tên trùng slug, ví dụ
`frontend/public/images/categories/mountain-bike.webp`. Ưu tiên `.webp`, rồi
`.jpg`, `.png`. Đổi tên tệp khi đổi slug; tải lại trang sau khi thay ảnh.
Vite theo dõi danh sách tệp để tránh request 404 khi chưa có ảnh; cần build
lại khi thêm ảnh vào bản production. Không có ảnh vẫn hiển thị placeholder.
Không tải ảnh Internet, không nhúng Base64, không thêm upload hoặc cột ảnh.

## Database và quy tắc nghiệp vụ

Không thêm/sửa migration, không thêm cột, không thay Seeder/Model hiện có.

**Ngăn xóa danh mục có sản phẩm hoặc danh mục con** là quy tắc được áp dụng
trong module này vì tài liệu nhóm chưa quy định. Tính cả sản phẩm nháp/ẩn;
không tự xóa hay bỏ liên kết dữ liệu liên quan. Số sản phẩm/danh mục con chỉ
đếm trực tiếp. Tên được phép trùng; slug bắt buộc duy nhất.

Ẩn cha không tự động ẩn con hoặc sản phẩm. API public chỉ trả danh mục đang
hoạt động và không trả thông tin của cha đã ẩn. Thống kê tab là tổng toàn
bảng, không bị giới hạn bởi tìm kiếm, bộ lọc hay trang hiện tại.

## Kiểm thử và sự cố môi trường

- `docker compose ps`: backend, frontend, MySQL, queue hoạt động;
  backend/MySQL healthy.
- `docker compose exec backend php artisan route:list --path=api/v1`:
  các route danh mục đã đăng ký, placeholder module khác được giữ nguyên.
- `docker compose exec backend php artisan test`: **31 test, 280 assertions
  thành công**, gồm 23 test danh mục và 8 test nền tảng, trên SQLite `:memory:`.
- `docker compose exec frontend npm run build`: thành công.
- Chrome/Playwright: kiểm tra tại 1924×1080, 1920×1080, 1440×900, 1366×768,
  768×1024, 390×844 và 320×740; không tràn ngang. Roboto và Font Awesome
  tải thực tế. Đã kiểm tra slug tự động/thủ công và xác nhận bỏ thay đổi.
- Chrome/Playwright với API thật, cookie Sanctum và CSRF trên database SQLite
  riêng: tạo cha/con, sửa, loại hậu duệ khỏi lựa chọn cha, giữ form khi API
  503, lưu lại thành công, chặn xóa cha có con, đổi trạng thái, public ẩn
  danh mục ngừng hoạt động, lọc kết hợp, không kết quả, phân trang/đổi số bản
  ghi, xóa thành công, API 500 và thử lại đều đạt. Không ghi nhận lỗi
  JavaScript hoặc yêu cầu ảnh bị 404 trong các luồng này.
- Kiểm tra thêm debounce chỉ gửi một request, response tìm kiếm cũ về muộn
  không ghi đè kết quả mới, ArrowDown/Enter chọn danh mục, Tab không thoát
  modal và Escape giữ form chưa lưu: đạt.
- Ảnh WebP hỏng chuyển sang JPG, không có JPG chuyển sang PNG, hết ảnh về
  placeholder không lặp; chọn danh mục trên mobile cuộn tới chi tiết: đạt.
- Build đã kiểm tra cả khi có tệp ảnh thật trong thư mục public; ảnh kiểm
  thử đã được gỡ sau kiểm tra.

Đã bật polling cho Vite trong container frontend (`CHOKIDAR_USEPOLLING`,
chu kỳ 300ms) vì Docker Desktop trên Windows chưa nhận đầy đủ sự kiện đổi
tệp. Container frontend đã được tạo lại để nhận cấu hình này. Dừng kiểm tra
thêm theo yêu cầu người dùng sau khi hoàn tất triển khai.

**Sự cố đã xử lý:** Lần chạy kiểm thử đầu gặp lỗi cấu hình nền tảng: Docker
đặt biến trong `$_SERVER`, ghi đè các giá trị `<env force="true">` của PHPUnit,
khiến `RefreshDatabase` tác động database local. Đã phục hồi từ binary log
trước lần chạy test trong một MySQL container cô lập, rồi khôi phục dữ liệu
về database local. Checksum của cả 24 bảng khớp bản phục hồi; gồm 2 tài
khoản, 5 danh mục, 33 sản phẩm và dữ liệu liên quan. Schema đã được đối chiếu
trùng khớp; các bộ đếm ID cũng được khôi phục theo snapshot. Bản sao binary
log và SQL nằm tại `%TEMP%\bikeshop-category-recovery\`, không đưa vào Git.

Đã bổ sung `<server force="true">` bên cạnh `<env>` trong `phpunit.xml` và
chốt chặn `Tests\TestCase::createApplication()` **trước RefreshDatabase**:
chỉ chấp nhận môi trường `testing`, SQLite `:memory:` và không có DB URL
chuyển hướng. Không vô hiệu hóa chốt chặn này để chạy test trên database thật.

## Chạy và truy cập

Theo README để cấu hình môi trường, Docker và tài khoản. Với database đã
có sẵn migration/dữ liệu:

```powershell
docker compose up -d
docker compose exec backend php artisan test
docker compose exec frontend npm run build
```

Đăng nhập tài khoản Admin theo `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD` đã
cấu hình, mở **http://localhost:5173/admin/categories**. Không đổi qua lại
`localhost` và `127.0.0.1` trong cùng phiên đăng nhập.

## Phạm vi còn lại

Chỉ hoàn thiện Trang 1. Các trang thương hiệu, sản phẩm, đơn hàng, thanh
toán và module khác giữ nguyên. Ảnh thực tế do người dùng bổ sung. Font/icon
CDN cần kết nối Internet. Các thay đổi chỉ nằm trong working tree, chưa commit.
