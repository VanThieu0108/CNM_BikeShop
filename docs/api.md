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
Các API thương hiệu, sản phẩm và ảnh sản phẩm đã được triển khai như dưới đây.

## Brand và Product Admin

Tất cả endpoint `/admin/*` bên dưới giữ middleware `auth:sanctum`, `admin` và
envelope chung. Danh sách trả `data: []` cùng `meta.current_page`, `last_page`,
`per_page`, `total`, `statistics`. Thống kê tab là số lượng toàn bảng, độc lập bộ lọc.

| Method | Path sau `/api/v1` | Chức năng |
|---|---|---|
| GET | `/brands` | Toàn bộ thương hiệu hoạt động. |
| GET | `/admin/brands` | Tìm tên/slug, lọc, sắp xếp và phân trang. |
| GET | `/admin/brands/options` | Toàn bộ lựa chọn thương hiệu, gồm cả ngừng hoạt động. |
| GET | `/admin/brands/{id}` | Chi tiết và `products_count` trực thuộc, mọi trạng thái. |
| POST | `/admin/brands` | Tạo; HTTP 201. |
| PUT | `/admin/brands/{id}` | Sửa thông tin. |
| PATCH | `/admin/brands/{id}/status` | Body `{ "is_active": false }`. |
| DELETE | `/admin/brands/{id}` | Chặn nếu có sản phẩm; không detach dữ liệu. |
| GET | `/products` | Sản phẩm `active` có phân trang và bộ lọc. |
| GET | `/products/{slug}` | Chi tiết sản phẩm `active`; trạng thái khác trả 404. |
| GET | `/admin/products` | Danh sách có danh mục, thương hiệu, ảnh. |
| GET | `/admin/products/config` | `max_images`, `max_image_size_kb` cho frontend. |
| GET | `/admin/products/{id}` | Chi tiết đầy đủ. |
| POST | `/admin/products` | Tạo sản phẩm và ảnh trong cùng transaction; HTTP 201. |
| PUT | `/admin/products/{id}` | Lưu sản phẩm và thay đổi gallery trong cùng transaction. |
| PATCH | `/admin/products/{id}/status` | Body `{ "status": "inactive" }`. |
| PATCH | `/admin/products/{id}/featured` | Body `{ "is_featured": true }`. |
| DELETE | `/admin/products/{id}` | Chặn nếu còn order item, cart item hoặc review. |
| POST | `/admin/products/{id}/images` | Multipart `images[]`; thêm một hoặc nhiều ảnh. |
| DELETE | `/admin/products/{id}/images/{imageId}` | Xóa ảnh thuộc sản phẩm, tự chọn đại diện còn lại. |
| PATCH | `/admin/products/{id}/images/{imageId}/primary` | Chọn duy nhất một ảnh đại diện. |
| PATCH | `/admin/products/{id}/images/reorder` | Body `{ "image_ids": [3, 1, 2] }`; đủ tất cả ảnh, không trùng. |

Query Brand: `search`, `status=all|active|inactive`,
`sort=newest|oldest|name_asc|name_desc`, `page>=1`, `per_page=10|20|50`.

Query Product bổ sung `status=all|draft|active|inactive`, `category_id`, `brand_id`,
`price_min`, `price_max`, `stock=all|in_stock|out_of_stock`, `is_featured=0|1`,
`sort=price_asc|price_desc`. Giá tối đa có thể dùng riêng; nếu nhập cả hai thì
`price_max >= price_min`. Tìm kiếm theo tên/SKU. Ký tự `%`, `_`, `!` được tìm
theo nghĩa đen. Trang vượt phạm vi được đưa về trang cuối hợp lệ.

Brand nhận `name`, `slug`, `description`, `is_active`. Slug tự tạo khi bỏ qua/null,
duy nhất và chỉ gồm chữ thường không dấu, số, dấu gạch ngang giữa từ. Tên được
trim và không bắt buộc unique. Sửa bỏ qua chính ID khi kiểm tra unique.

Product nhận `name`, `sku` (tối đa 80, unique), `slug` (unique), `category_id`
và `brand_id` nullable, `description`, `price_vnd`, `stock_quantity`,
`specifications` (object tên: giá trị), `status`, `is_featured`. Giá là integer
VND từ 0 đến `9007199254740991` để frontend biểu diễn chính xác. Tồn kho là
integer từ 0 đến `4294967295`. Tối đa 100 thông số, tên duy nhất sau trim/không
phân biệt hoa thường; tên tối đa 255, giá trị scalar không rỗng tối đa 1.000 ký tự.

Khi sửa **không đổi tồn kho**, bỏ `stock_quantity` khỏi body. Khi thay đổi,
gửi cả `stock_quantity` và `stock_original` (số lượng khi tải/xác nhận lại form).
Service so sánh dưới row lock; xung đột trả HTTP 409:

```json
{
  "success": false,
  "message": "Tồn kho đã thay đổi. Vui lòng kiểm tra số lượng mới trước khi lưu.",
  "code": "STOCK_CONFLICT",
  "errors": { "stock_quantity": ["Tồn kho hiện tại: 3. Vui lòng xác nhận lại."] },
  "meta": { "current_stock": 3 }
}
```

Form có ảnh gửi multipart. Với PUT, dùng POST và `_method=PUT` để PHP đọc file.
`specifications` và `image_order` là chuỗi JSON trong multipart. `images[]` chứa
file mới; `image_order` chứa token `image:{id}` cho ảnh hiện tại và `upload:{index}`
cho file mới theo thứ tự upload. `primary_image` là một token trong danh sách.
Nếu gửi `image_order`, ảnh cũ bị bỏ khỏi danh sách sẽ bị xóa khi lưu; nếu không
gửi thì giữ ảnh cũ và nối file mới. Mọi file mới phải xuất hiện đúng một lần.

Mặc định tối đa 8 ảnh/sản phẩm, 5 MB/ảnh. Backend kiểm tra MIME, đuôi file, nội
dung ảnh và tự sinh tên. File lưu bằng public Storage trong `products/{id}/`;
`image_url` trả URL từ `APP_URL`. Transaction lỗi sẽ rollback product/image rows
và dọn file mới; file cũ chỉ dọn sau commit, chỉ trong vùng module và không còn
được dùng chung. Lỗi dọn file sau commit được ghi log, không biến một lần lưu
thành công thành lỗi khiến người dùng tạo lại sản phẩm.

Validation trả 422 `VALIDATION_ERROR`; không đăng nhập 401, thiếu quyền 403,
không tồn tại/ảnh sai sản phẩm 404, xung đột tồn kho 409, lỗi hệ thống 500.
