# Bike Shop

Monorepo đồ án web bán xe đạp: Laravel REST API, React/Vite SPA và MySQL, chạy
bằng Docker Compose. Laravel dùng cookie session qua Sanctum cho SPA first-party.

## Yêu cầu

- Docker Desktop với Docker Compose v2 đang chạy.
- Node/npm chỉ cần khi muốn chạy frontend ngoài Docker.
- PHP 8.3+ và Composer chỉ cần khi muốn chạy backend ngoài Docker.

## Chạy lần đầu

Từ thư mục gốc repo, tạo ba file môi trường:

```powershell
Copy-Item .env.example .env
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Đổi mật khẩu MySQL ở cả `.env` và `backend/.env` cho khớp. Đặt mật khẩu seed
riêng trong `backend/.env`. Các khóa Google, Facebook, Mailtrap, Stripe và
chatbot để trống đến khi nhóm được cấp credentials.

Khởi động các container:

```powershell
docker compose up --build -d
docker compose exec backend php artisan migrate --seed
```

Backend container tự cài Composer dependencies và tạo `APP_KEY` trong
`backend/.env` ở lần khởi động đầu. Frontend container cài npm dependencies.
Queue worker chạy riêng, đợi migration hoàn tất rồi xử lý email từ bảng `jobs`.

Mở ứng dụng:

- Frontend: <http://localhost:5173>
- API health: <http://localhost:8000/api/v1/health>
- MySQL từ máy host: `127.0.0.1:3307`

Admin và user seed dùng `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` và
`SEED_USER_EMAIL` / `SEED_USER_PASSWORD` trong `backend/.env`. Chỉ dùng các
placeholder mặc định cho môi trường phát triển cục bộ.

## Kiểm tra và lệnh thường dùng

```powershell
docker compose ps
docker compose logs -f backend queue frontend
docker compose exec backend php artisan route:list --path=api/v1
docker compose exec backend php artisan migrate:status
docker compose exec backend php artisan migrate:fresh --seed
docker compose exec frontend npm run build
```

`migrate:fresh` xóa dữ liệu hiện có trong database trước khi migrate lại; chỉ
dùng trên database dev. Xem job lỗi bằng `docker compose exec backend php artisan
queue:failed`.

## Stripe local webhook

1. Cấu hình Stripe CLI và đăng nhập test account:

   ```powershell
   stripe login
   stripe listen --forward-to localhost:8000/api/v1/payments/stripe/webhook
   ```

2. Stripe CLI in ra signing secret dạng `whsec_...`. Gán giá trị đó vào
   `STRIPE_WEBHOOK_SECRET` trong `backend/.env`, rồi khởi động lại API và worker:

   ```powershell
   docker compose restart backend queue
   ```

3. Stripe webhook luôn kiểm tra chữ ký trước khi xử lý. Các event ID đã nhận
   được lưu để bỏ qua webhook gửi lặp. Event `checkout.session.expired` hủy đơn
   chưa thanh toán và hoàn kho tối đa một lần.

Endpoint tạo Checkout Session đang trả `501` để module Payment hoàn thiện sau.
Do đó webhook CLI có thể kiểm tra đường truyền/chữ ký ngay; xử lý đơn cần có
payment session được lưu trong database.

## Auth, CORS và cookie

FE dùng `http://localhost:5173`, API dùng `http://localhost:8000`.
`backend/config/cors.php`, `SANCTUM_STATEFUL_DOMAINS`, `SESSION_DOMAIN=localhost`,
`SameSite=Lax` và `Secure=false` đã được đặt cho local HTTP. FE xin CSRF cookie
qua `/sanctum/csrf-cookie` trước register/login và gửi cookie trên API requests.
Không đổi giữa `localhost` và `127.0.0.1` trong cùng một phiên trình duyệt.

## Tình trạng API

Email/password auth, contact form và Product Admin (danh mục, thương hiệu, sản phẩm,
gallery ảnh) hoạt động. Endpoint module chưa xây dựng
trả HTTP `501` cùng `meta.owner`. Danh sách đầy đủ ở [docs/api.md](docs/api.md),
schema/quan hệ ở [docs/database.md](docs/database.md), phân công ở
[docs/tasks.md](docs/tasks.md).

Trang danh mục: đăng nhập Admin rồi mở <http://localhost:5173/admin/categories>.
Xem [báo cáo triển khai danh mục](docs/category-management.md) và
[hướng dẫn thêm ảnh](frontend/public/images/categories/README.md).

Các trang Product Admin còn lại:

- Thương hiệu: <http://localhost:5173/admin/brands>.
- Sản phẩm: <http://localhost:5173/admin/products>.
- Thêm: <http://localhost:5173/admin/products/create>.
- Sửa: `http://localhost:5173/admin/products/{id}/edit`.

Xem [báo cáo và checklist từng case](docs/product-admin-management.md) và
[hướng dẫn ảnh tĩnh/upload](frontend/public/images/README.md).

Backend entrypoint tự chạy `storage:link`; PHP Docker được cấu hình upload 5 MB,
8 file/request trong `backend/product-uploads.ini`. Khi chạy native, cần cấu hình
PHP tương ứng và chạy `php artisan storage:link`. Ảnh runtime được giữ trong
public Storage của backend, không được commit vào frontend.

Chạy kiểm thử bằng `docker compose exec backend php artisan test`. Cấu hình
PHPUnit ép cả biến `server` và `env` sang SQLite `:memory:`. `Tests\TestCase`
chặn khởi tạo test nếu môi trường không phải `testing` hoặc trỏ ra ngoài
SQLite trong bộ nhớ, trước khi `RefreshDatabase` chạy.

## Chạy frontend hoặc backend ngoài Docker

Frontend cần Node 20.19+:

```powershell
cd frontend
npm install
npm run dev
```

Backend cần PHP 8.3+ và Composer. Copy `backend/.env.example` thành
`backend/.env`, đặt `DB_HOST=127.0.0.1` khi MySQL chạy trực tiếp trên máy host,
sau đó cài dependencies và migrate:

```powershell
cd backend
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

Xem [CONTRIBUTING.md](CONTRIBUTING.md) trước khi mở PR.
