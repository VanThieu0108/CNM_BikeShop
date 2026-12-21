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
