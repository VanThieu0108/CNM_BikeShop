# Database design

Migrations are the only schema source. No standalone `schema.sql` is maintained.
All prices and amounts use integer VND (`BIGINT UNSIGNED`) because VND is a
zero-decimal Stripe currency.

## Tables

| Table | Purpose and key constraints |
|---|---|
| `users` | `name`, unique `email`, nullable password for OAuth-only signups, `role` (`user`/`admin`), `phone`, `avatar_url`, `is_active`, verification timestamp. |
| `social_accounts` | Belongs to user; unique provider/provider ID for Google and Facebook. Email is not used to silently attach an OAuth account. |
| `password_reset_tokens` | Laravel password reset records. |
| `categories` | Product categories with nullable self-reference `parent_id`; unique slug. |
| `brands` | Bike brands; unique slug. |
| `products` | Category and brand foreign keys; unique SKU and slug; VND price, stock, JSON specifications, status. |
| `product_images` | Product image URL, alt text, display order, primary flag. |
| `carts` | One cart per user; status supports conversion after checkout. |
| `cart_items` | Cart/product/quantity; unique cart/product pair. |
| `orders` | User, unique order number, order and payment statuses, VND totals, shipping-address snapshot, nullable `stock_restored_at`. |
| `order_items` | Order line with product reference and immutable name/SKU/image/price snapshots. |
| `payments` | Order, Stripe identifiers, amount/currency/status, timestamps and provider metadata. |
| `webhook_events` | Unique provider event ID for idempotent webhook handling. |
| `reviews` | User/product, rating, comment, moderation state and moderator; unique user/product pair. |
| `chat_conversations` | User chat history. |
| `chat_messages` | Conversation, user/assistant role, content and optional metadata. |
| `contact_messages` | Contact form submissions and status. |
| `jobs`, `job_batches`, `failed_jobs` | Laravel database queue tables used by the mail worker. |

## Category management rules

Category CRUD reuses the existing `categories` schema without migrations or
an `image_url` column. Static images follow the category slug; see
`frontend/public/images/categories/README.md`.

The Category service prevents deleting a category that still has direct
products (including draft/inactive products) or direct child categories. It
does not delete or detach related data. This is a module business rule added
for Category Management; the existing nullable foreign keys stay unchanged.
Parent changes are checked for cycles inside a transaction with category rows
locked in ID order. Category status changes apply only to the selected row.

## Order and stock rules

`orders.status`: `pending`, `confirmed`, `shipping`, `completed`, `cancelled`.
`orders.payment_status`: `unpaid`, `paid`, `failed`, `refunded`.

Order creation locks each product row and decrements stock within one database
transaction. Cancellation of an unpaid order or a verified Stripe session-expired
webhook locks the order, restores stock only when `stock_restored_at` is null,
and sets that timestamp in the same transaction. Replayed cancellation and
webhook requests therefore cannot restore the same order twice.

## Relationship sketch

```text
Category ──< Product >── Brand
                 ├──< ProductImage
                 ├──< CartItem >── Cart >── User
                 ├──< OrderItem >── Order >── User
                 └──< Review >── User
User ──< SocialAccount
User ──< ChatConversation ──< ChatMessage
Order ──< Payment
```
