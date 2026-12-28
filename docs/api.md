# API contract

Base path: `/api/v1`. Browser SPA authentication uses Sanctum cookies and CSRF.
Protected routes use `auth:sanctum`; admin routes additionally use the admin
role middleware.

Success envelope:

```json
{"success":true,"message":"OK","data":{}}
```

Error envelope:

```json
{"success":false,"message":"Validation failed","code":"VALIDATION_ERROR","errors":{"email":["The email field is required."]}}
```

Paginated responses include `meta` with pagination values. Not-yet-built module
routes return HTTP `501` and include `code: NOT_IMPLEMENTED` and `meta.owner`.

| Module | Endpoints | Owner |
|---|---|---|
| Health | `GET /health` | Thiệu |
| Auth core | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` | Hoạt động; Thiệu foundation |
| Auth extensions | `POST /auth/forgot-password`, `POST /auth/reset-password`, `GET /auth/{provider}/redirect`, `GET /auth/{provider}/callback`, `PATCH /auth/me` | Minh |
| Admin users | `GET /admin/users`, `GET /admin/users/{id}`, `PATCH /admin/users/{id}`, `PATCH /admin/users/{id}/status` | Minh |
| Product | `GET /categories`, `GET /brands`, `GET /products`, `GET /products/{slug}`; admin CRUD for categories, brands and products | Đạt |
| Cart/order | `GET /cart`, `POST /cart/items`, `PATCH /cart/items/{id}`, `DELETE /cart/items/{id}`, `POST /orders`, `GET /orders`, `GET /orders/{id}`; admin order list/status | Dĩ |
| Payment | `POST /payments/checkout-session`, `GET /payments/{id}`, `POST /payments/stripe/webhook` | Thiệu |
| Review | Product review list/create; own review update/delete; admin review list/moderation | Huy |
| Chatbot | Conversation list/create/detail/delete and message creation | Văn |
| Dashboard | Admin summary, sales and product statistics | Huy |
| Contact | `POST /contact` | Hoạt động; Huy (form/UI), Thiệu (mail service) |

Social endpoints are still 501-owned by Minh. `SocialAccountLinkPolicy` defines
the safe callback rule for that work: profiles without a verified email cannot
create an account, and an existing same-email account is never silently linked;
the user must sign in and use an explicit linking flow.

The Stripe webhook validates `Stripe-Signature` against the raw request body and
`STRIPE_WEBHOOK_SECRET` before processing. It records the event ID before
applying changes. A successful payment dispatches `OrderPaid`; a verified
`checkout.session.expired` event restores inventory once and marks the unpaid
order cancelled/failed. Checkout session creation remains a 501 placeholder.

## Category Management — đã triển khai

Các endpoint dưới đây giữ envelope `ApiResponse`. Tất cả `/admin/categories`
yêu cầu session Sanctum và quyền `admin`.

| Method | Path (sau `/api/v1`) | Chức năng |
|---|---|---|
| GET | `/categories` | Toàn bộ danh mục hoạt động; không trả thông tin cha đã ngừng hoạt động. |
| GET | `/admin/categories` | Danh sách có phân trang, quan hệ cha, số sản phẩm và danh mục con trực tiếp. |
| GET | `/admin/categories/options` | Toàn bộ lựa chọn cha, gồm `id`, `parent_id`, `name`, `slug`, `is_active`; không phân trang. |
| GET | `/admin/categories/{id}` | Chi tiết một danh mục. |
| POST | `/admin/categories` | Tạo danh mục; trả HTTP 201. |
| PUT | `/admin/categories/{id}` | Lưu đầy đủ thông tin danh mục. |
| PATCH | `/admin/categories/{id}/status` | Đổi trạng thái bằng `{ "is_active": true }`. |
| DELETE | `/admin/categories/{id}` | Xóa danh mục không chứa sản phẩm hoặc danh mục con. |

Query cho danh sách admin:

| Tham số | Giá trị | Mặc định |
|---|---|---|
| `search` | Tìm tên hoặc slug, tối đa 255 ký tự; `%`, `_`, `!` là ký tự tìm kiếm thường. | Rỗng |
| `status` | `all`, `active`, `inactive` | `all` |
| `type` | `all`, `root`, `child` | `all` |
| `parent_id` | ID cha tồn tại; lọc con trực tiếp | Không lọc |
| `sort` | `name_asc`, `name_desc`, `newest`, `oldest` | `newest` |
| `per_page` | `10`, `20`, `50` | `10` |
| `page` | Số nguyên từ 1; tự đưa về trang cuối hợp lệ nếu vượt phạm vi | `1` |

Có thể kết hợp các tham số. `meta` gồm `current_page`, `last_page`, `per_page`,
`total` (tổng khớp bộ lọc) và `statistics: { total, active, inactive }` (thống kê
toàn bộ bảng danh mục, độc lập với bộ lọc và trang hiện tại).

Body tạo/sửa:

```json
{
  "name": "Xe đạp địa hình",
  "slug": "xe-dap-dia-hinh",
  "parent_id": null,
  "description": "Dành cho đường địa hình.",
  "is_active": true
}
```

Tên và slug được trim, tối đa 255 ký tự. Tên không yêu cầu duy nhất. Slug duy
nhất, chỉ dùng `[a-z0-9]` và một dấu `-` giữa các nhóm ký tự; bỏ qua ID hiện
tại khi sửa. Nếu bỏ qua slug/null, server tự tạo từ tên. Cha phải tồn tại,
không được là chính mình hoặc hậu duệ. Lỗi validation và ngăn xóa trả HTTP
422 với `code: VALIDATION_ERROR`, chi tiết tiếng Việt trong `errors`.

Trạng thái danh mục là độc lập: ẩn cha không tự ẩn con, không sửa trạng thái
sản phẩm. Đếm sản phẩm gồm mọi trạng thái và chỉ đếm sản phẩm trực thuộc.
Các API thương hiệu, sản phẩm và ảnh sản phẩm vẫn là placeholder.
