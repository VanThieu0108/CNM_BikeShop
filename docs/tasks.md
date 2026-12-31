# Team tasks and dependencies

## Owners

| Person | Work |
|---|---|
| Nguyễn Văn Thiệu | Monorepo, Docker, database foundation, shared UI/layout, Stripe and signed webhooks, shared Mailtrap config/templates, `OrderPaid` mail, reviews/merge and deployment. |
| Trần Văn Minh | Register/login extensions, Google/Facebook, password reset, profile and admin user management. Facebook without email requires an explicit email flow; no unverified same-email auto-link. |
| Lê Viết Đạt | Categories, brands, bikes, images, search/filter/pagination and admin CRUD. |
| Ngô Tấn Dĩ | Cart, order creation, history/status and admin order management; row-lock stock decrement and idempotent restoration behavior. |
| Nguyễn Đình Văn | Product-aware chatbot, chat history and chat UI. |
| Ngô Hoàng Huy | Reviews/comments/moderation, contact form UI and dashboard statistics. |

## Suggested order

1. Thiệu creates the repository foundation, migrations/models/seeders, API
   response conventions, Docker services, shared layouts and email event path.
2. Minh and Đạt build on the seeded user/product models.
3. Dĩ depends on Auth and Product; Payment depends on Order.
4. Huy review flows depend on Product/Auth; dashboard depends on Order/Payment.
5. Văn uses the Product API and Auth-owned conversation identity.
6. Integrate and verify the fresh-clone README path, migrations and seeders.

## Git and PR rules

- `feature/*` branches create pull requests into `develop`.
- `develop` creates a pull request into `main` after the integration is stable.
- Do not push directly to `main` or `develop`.
- Use a focused commit per logical change, with a short imperative subject.
- PRs describe scope, migrations/API changes and verification steps; request at
  least one teammate review before merge.

## Mail implementation status

- Mailtrap SMTP settings are documented in both environment examples; no real
  credentials are committed.
- `MailService` queues order-paid confirmations, contact notices, and the shared
  password-reset mailable. The Blade templates use a shared branded layout and
  display VND and Asia/Ho_Chi_Minh timestamps.
- `SendOrderPaidMail` and `SendContactMail` retry queued failures; Docker Compose
  runs the queue worker, and PHPUnit covers queued message delivery.

## Code conventions

- Keep controllers thin; validate with module Requests and put business rules in
  module Services.
- Keep API response envelopes and error codes consistent.
- A feature imports another frontend feature only through its `index.js`.
- Keep monetary values as integer VND and use the shared VND/date formatters.
- Make inventory changes inside database transactions with row locks.
