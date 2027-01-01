# Ảnh sử dụng trên website

Bộ ảnh được phân phối từ 10 tệp người dùng cung cấp trong `products/`.
Các tệp được đổi tên hoặc sao chép nguyên nội dung, giữ nguyên định dạng và chất lượng.
Đường dẫn trên web bắt đầu bằng `/images/`, không có `public`.

## Ảnh sản phẩm

Trang danh sách, chi tiết và quản trị tự tìm `products/{slug}.{webp,jpg,jpeg,png}`
khi sản phẩm chưa có ảnh tải lên. Để dùng ảnh tĩnh, slug sản phẩm trong database
cần trùng tên tệp ở bảng sau (không tính phần mở rộng).

| Mẫu xe | Tệp sau khi sắp xếp | Tệp ban đầu |
| --- | --- | --- |
| DTBike DT2000 | `products/dtbike-dt2000.jpg` | `2-1-1.jpg` |
| Galaxy TH19 24 inch | `products/galaxy-th19-24-inch.jpg` | `ngoai-hinh-xe-dap-dia-hinh-galaxy-th19-24-inch.jpg` |
| Catani M360 26 inch | `products/catani-m360-26-inch.jpg` | `Xe-Dap-Dia-Hinh-26-Inch-Catani-M360-scaled.jpg` |
| Calli 7100 xanh nhạt | `products/calli-7100.webp` | `xe-dap-dia-hinh-calli-7100-xanh-nhat.webp` |
| Fascino 558 | `products/fascino-558.webp` | `xe-dap-dia-hinh-fascino-558-6.webp` |
| Califa C240 24 inch | `products/califa-c240-24-inch.jpg` | `Xe-Dap-Dia-Hinh-MTB-Califa-C240-24-Inch-14-1024x680.jpg` |
| Twitter Leopard Pro 27.5 inch | `products/twitter-leopard-pro-27-5-inch.jpg` | `Xe-Dap-Dia-Hinh-Twitter-Leopard-Pro-27.5-Inch.jpg` |
| Fornix MTB 24 inch | `products/fornix-mtb-24-inch.jpg` | `xe-dap-mtb-24-inch-phu-hop-hoc-sinh-cap-2.jpg` |
| Black Line 26 inch đen vàng | `products/black-line-26-inch-den-vang.jpg` | `xe-dap-the-thao-26-inch-black-line-de-shimano-mau-den-vang.jpg` |
| Fascino FS324 | `products/fascino-fs324.jpg` | `xe-dia-hinh-fs324-1.jpg` |

Ví dụ: sản phẩm Calli 7100 có slug `calli-7100` sẽ dùng
`/images/products/calli-7100.webp`. Nếu slug thực tế khác, đổi tên tệp cho khớp.
Không đổi slug của một mẫu xe khác chỉ để dùng chung ảnh.

Các sản phẩm Giant/Trek trong `DatabaseSeeder.php` chưa có ảnh tương ứng trong
bộ này. Không gán ảnh của các hãng khác cho các mẫu xe đó.

## Ảnh danh mục

| Tệp | Nguồn ảnh | Nơi sử dụng |
| --- | --- | --- |
| `categories/mountain-bike.webp` | Calli 7100 | Danh mục có slug `mountain-bike`, khớp dữ liệu mẫu |
| `categories/xe-dap-dia-hinh.webp` | Calli 7100 | Danh mục có slug `xe-dap-dia-hinh` |

Hai tên tệp hỗ trợ hai cách đặt slug cho cùng loại xe địa hình.
Bộ ảnh hiện tại chưa có ảnh xe đường trường, xe điện hoặc xe thành phố.
Xem thêm hướng dẫn trong `categories/README.md`.

## Banner

| Tệp | Nguồn ảnh | Nơi sử dụng |
| --- | --- | --- |
| `banners/customer/hero-mountain.webp` | Calli 7100 | Minh họa trang chủ `/` và banner đầu trang `/products` |
| `banners/customer/hero-performance.jpg` | Twitter Leopard Pro | Banner thứ hai trang `/products` |
| `banners/customer/hero-adventure.jpg` | Galaxy TH19 | Banner thứ ba trang `/products` |

Danh sách banner được khai báo trong `src/features/product/utils/customer.js`.

## Ảnh đại diện thương hiệu

Trang quản trị thương hiệu tìm ảnh theo `brands/{slug}.{webp,jpg,jpeg,png}`.
Các ảnh dưới đây là **ảnh xe đại diện**, không phải logo thương hiệu:

| Slug thương hiệu | Tệp | Mẫu xe đại diện |
| --- | --- | --- |
| `dtbike` | `brands/dtbike.jpg` | DTBike DT2000 |
| `galaxy` | `brands/galaxy.jpg` | Galaxy TH19 |
| `catani` | `brands/catani.jpg` | Catani M360 |
| `calli` | `brands/calli.webp` | Calli 7100 |
| `fascino` | `brands/fascino.webp` | Fascino 558 |
| `califa` | `brands/califa.jpg` | Califa C240 |
| `twitter` | `brands/twitter.jpg` | Twitter Leopard Pro |
| `fornix` | `brands/fornix.jpg` | Fornix MTB 24 inch |
| `black-line` | `brands/black-line.jpg` | Black Line 26 inch |

`logos/`, `backgrounds/` và `placeholders/` được giữ trống vì chưa có ảnh phù hợp
trong bộ ảnh được cung cấp.

Khi thêm hoặc đổi tên ảnh, tải lại trang đang chạy Vite. Với bản production,
chạy lại `npm run build` trong thư mục `frontend`.
