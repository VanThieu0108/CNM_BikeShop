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
| Payment | `POST /payments/checkout-session`, `GET /payments/{id}`, `GET /admin/payments`, `POST /payments/stripe/webhook` | Thiệu |
| Review | Product review list/create; own review update/delete; admin review list/moderation | Huy |
| Chatbot | Conversation list/create/detail/delete and message creation | Văn |
| Dashboard | Admin summary, sales and product statistics | Huy |
| Contact | `POST /contact` | Hoạt động; Huy (form/UI), Thiệu (mail service) |

Social endpoints are still 501-owned by Minh. `SocialAccountLinkPolicy` defines
the safe callback rule for that work: profiles without a verified email cannot
create an account, and an existing same-email account is never silently linked;
the user must sign in and use an explicit linking flow.

### Payment

| Method and path | Access | Behavior / errors |
|---|---|---|
| `POST /payments/checkout-session` | Signed-in owner | Body: `{ "order_id": 1 }`. Only `pending` + `unpaid` orders can start checkout; amount is calculated from order item snapshots and shipping in VND integer units. Returns `payment` and `checkout_url`. Errors: `403 PAYMENT_FORBIDDEN`, `422 ORDER_NOT_PAYABLE` / validation, `409 CHECKOUT_SESSION_EXPIRED`, `503 STRIPE_NOT_CONFIGURED` / `STRIPE_UNAVAILABLE`. |
| `GET /payments/{id}` | Payment owner or admin | Returns payment/order status and amount. Other users receive `403 PAYMENT_FORBIDDEN`. |
| `GET /admin/payments?status=pending&per_page=15` | Admin | Paginated payment list; `status` is optional (`pending`, `succeeded`, `failed`, `expired`, `cancelled`). |
| `POST /payments/stripe/webhook` | Stripe signature | Verifies `Stripe-Signature` against the raw body and `STRIPE_WEBHOOK_SECRET`; invalid signature is `400 INVALID_STRIPE_SIGNATURE`. Event IDs are unique and repeated events return 200 without applying changes again. |

`checkout.session.completed` (paid), `checkout.session.async_payment_succeeded`,
and `payment_intent.succeeded` mark payment/order paid and dispatch `OrderPaid`
once. `checkout.session.async_payment_failed` marks them failed. A verified
`checkout.session.expired` marks the session expired, cancels the unpaid order,
and restores stock once through `OrderInventoryService`.

Set `STRIPE_SUCCESS_URL` and `STRIPE_CANCEL_URL` to the FE result routes. The
return pages query `GET /payments/{id}`; query-string status is never trusted.
For local events, run `stripe listen --forward-to
localhost:8000/api/v1/payments/stripe/webhook` and copy the CLI `whsec_...` into
`backend/.env`.
