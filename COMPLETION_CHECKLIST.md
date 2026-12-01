# Febonic Software Completion Checklist

This checklist is based on the implementation currently in the repository. It separates the existing MVP foundation from the work required for a secure, production-ready operations product.

## Status legend

- [x] Present in the current MVP
- [ ] Still required
- [!] Critical before production

## 0. Immediate security and scope decisions

- [!] Rotate all credentials currently present in `.env.local` and verify the file is ignored and never committed.
- [ ] Confirm the production scope: internal operations dashboard only, or internal dashboard plus customer-facing Shopify/website agent.
- [ ] Confirm the primary business region, timezone, language, tax rules, and currency. The current UI formats money as INR while the business profile references Dubai.
- [ ] Decide which channels are required at launch: email, WhatsApp, phone/human handoff, or all three.
- [ ] Define launch roles and approval authority: owner, production, delivery coordinator, sales, and support.
- [ ] Define success metrics: order turnaround, on-time delivery, response time, unresolved urgent requests, and customer satisfaction.

## 1. Core platform foundation

- [x] Next.js dashboard shell, responsive navigation, overview, operations, orders, customers, products, urgent requests, communications, settings, and agent pages.
- [x] Supabase-backed reads and mutations through server routes.
- [x] Database migrations for users, leads, order lifecycle, order items, sales, work orders, invoices, deliveries, dispatches, feedback, status history, and customer-agent records.
- [ ] Apply and verify every migration in the selected production Supabase project.
- [ ] Reconcile the legacy UI model with the newer canonical schema. The UI currently uses legacy fields such as `order_status`, while the schema also defines `lifecycle_status`, payment, invoice, work-order, and delivery fields.
- [ ] Add a single typed data-access/service layer instead of keeping database mapping logic inside the API route and context.
- [ ] Add reliable server-side validation for every request body and mutation.
- [ ] Replace length-based, `Math.random()`, and client-generated IDs with database-generated IDs/codes.
- [ ] Add consistent audit fields: actor, timestamp, source, and reason for important changes.
- [ ] Add pagination/filtering at the database level for larger datasets.

## 2. Authentication, authorization, and security

- [ ] Implement Supabase Auth sign-in, sign-out, password reset, and session refresh.
- [ ] Replace the hard-coded demo owner identity with the authenticated user.
- [ ] Load staff profiles from `public.users` and enforce active/inactive status.
- [ ] Implement role-based permissions for owner, production, delivery coordinator, sales, and support.
- [ ] Enforce authorization on the server for every read, mutation, agent tool, and outbound message.
- [ ] Review and test RLS policies for every exposed table. The migrations enable RLS, but policies and authorization flows still need to be completed and verified.
- [ ] Add route protection and API authorization; do not rely on hidden UI controls.
- [ ] Add rate limiting, abuse protection, request size limits, and CSRF/origin protection where applicable.
- [ ] Redact customer and credential data from logs and AI prompts where not necessary.
- [ ] Add secret management for deployment; keep provider keys server-only.
- [ ] Document data retention, deletion, export, consent, and privacy requirements.

## 3. Customer and lead management

- [x] Customer directory with search, filters, history, lifetime spend, add, and edit flows.
- [ ] Build the lead workflow backed by the `leads` table: capture, assignment, follow-up, conversion, lost reason, and reporting.
- [ ] Add customer validation and duplicate detection for email, phone, and company.
- [ ] Support corporate customers, billing address, delivery address, GST/tax information, and customer notes.
- [ ] Define and implement customer merge/archive rules.
- [ ] Record consent and opt-out status separately for email and WhatsApp.
- [ ] Add import/export and data correction tools with permissions.

## 4. Sales, orders, and payments

- [x] Order search, filtering, sorting, pagination, CSV export, detail editing, and creation flow.
- [ ] Finalize the order lifecycle and make the allowed transitions consistent in UI, API, database triggers, and agent tools.
- [ ] Support multiple custom order items using `order_items`; do not model every order as one product.
- [ ] Build sales/order confirmation workflow using the `sales` table.
- [ ] Add quotes, discounts, deposits, payment schedules, payment method, payment reference, and payment status.
- [ ] Integrate the chosen payment provider or document a manual-payment workflow.
- [ ] Prevent production from starting until payment rules are satisfied.
- [ ] Add cancellation, refund, partial refund, and change-order rules.
- [ ] Generate unique human-readable order codes and maintain status history.
- [ ] Add server-side totals calculation and currency/tax rounding rules.

## 5. Production and inventory operations

- [x] Production board view exists in the operations page.
- [ ] Make work orders durable and backed by `work_orders` and `work_items`.
- [ ] Add assignment to a production team/person, required-by dates, instructions, attachments, and rework reasons.
- [ ] Add item-level production statuses, quality-check approval, defects, and completion evidence.
- [ ] Decide whether inventory is required. If yes, implement stock, reservations, purchasing, suppliers, and low-stock alerts.
- [ ] Add product catalogue administration with image upload, variants, materials, dimensions, price history, and archive status.
- [ ] Add production capacity and bottleneck reporting.

## 6. Delivery and after-sales

- [x] Delivery watchlist and order delivery fields exist in the dashboard.
- [ ] Make deliveries and dispatches durable using the `deliveries` and `dispatches` tables.
- [ ] Add delivery assignment, address validation, delivery slot, driver/partner, proof of delivery, failed delivery, and rescheduling.
- [ ] Integrate a logistics provider or define the manual dispatch process.
- [ ] Add customer delivery tracking/status page if required.
- [ ] Implement installation, warranty, repair, return, and service-request workflows.
- [ ] Capture customer feedback and link it to the order/delivery.

## 7. Communications

- [x] Communications log UI, email route, confirmation-gated agent email, and notification tables exist.
- [ ] Verify a production email domain with Resend and remove test-recipient routing.
- [ ] Move all provider sends behind one durable notification service.
- [ ] Persist message state with provider message ID, attempts, timestamps, failure reason, and idempotency key.
- [ ] Add queue/worker or retry processing for pending and failed notifications.
- [ ] Add approved templates for order confirmation, payment, production, delivery, delay, service, and follow-up messages.
- [ ] Complete WhatsApp Business integration: provider account, credentials, webhook verification, inbound messages, templates, opt-in/opt-out, delivery/read status, retries, and human handoff.
- [ ] Replace the current simulated communications actions with provider-backed actions.
- [ ] Add an audit trail for who approved and sent every outbound message.

## 8. AI agents

- [x] Internal `/agent` with read tools and confirmation-gated writes.
- [x] `/agents` demo page showing intended WhatsApp and email journeys.
- [ ] Add authenticated user/role context to agent requests.
- [ ] Validate tool arguments against the database and current record state before applying a write.
- [ ] Add idempotency and conflict handling for repeated confirmations.
- [ ] Add structured tool results and better error recovery when Supabase or providers fail.
- [ ] Add prompt/version tracking, model limits, cost controls, timeout handling, and observability.
- [ ] Add AI safety tests: prompt injection, data leakage, unauthorized writes, ambiguous customers/orders, and fabricated status.
- [ ] Wire the customer-facing agent to approved tools for order verification, order tracking, enquiries, service requests, and appointment requests.
- [ ] Add OTP/identity verification and protect against exposing another customer’s order data.
- [ ] Implement appointment availability, booking, cancellation, timezone handling, and human handoff if the customer agent is in scope.

## 9. Settings and administration

- [x] Settings UI for profile, team, notifications, WhatsApp, and email configuration.
- [ ] Persist settings in a secure, tenant/workspace-scoped store instead of session-only UI state.
- [ ] Never store raw provider secrets in ordinary settings rows or return them to the browser.
- [ ] Add team invitation, role assignment, deactivation, and permission management.
- [ ] Add business profile, address, tax details, currency, timezone, and working hours.
- [ ] Add notification preferences per role and per event.
- [ ] Add audit-log viewer and administrative data-repair tools.

## 10. Quality, testing, and reliability

- [ ] Fix the current lint errors and remove or justify unused imports/variables.
- [ ] Add unit tests for domain rules, mapping functions, totals, status transitions, permissions, and notification formatting.
- [ ] Add API/integration tests for Supabase reads, mutations, auth, RLS, agent confirmations, and provider failures.
- [ ] Add browser end-to-end tests for sign-in, order creation, status update, payment gating, urgent request resolution, and outbound message approval.
- [ ] Add migration checks and seed data for local/staging environments.
- [ ] Add loading, empty, error, retry, offline, and duplicate-submit states to all major workflows.
- [ ] Test mobile layouts and accessibility: keyboard navigation, labels, focus states, contrast, screen readers, and reduced motion.
- [ ] Test timezone, currency, date, number, and locale behavior.
- [ ] Add backup/restore and disaster-recovery verification for Supabase.
- [ ] Add error tracking, structured logs, uptime monitoring, and alerts for failed jobs/provider outages.
- [ ] Run `npm run typecheck`, `npm run lint`, and `npm run build` cleanly in CI.

## 11. Deployment and launch

- [ ] Choose and configure hosting for the Next.js app and production environment variables.
- [ ] Confirm the AWS selected Region if AWS services are used; create Regional resources only there.
- [ ] Configure staging and production Supabase projects/environments.
- [ ] Run migrations through a controlled deployment process and verify RLS after deployment.
- [ ] Configure domain, HTTPS, DNS, email DNS records, and webhook endpoints.
- [ ] Configure WhatsApp/provider webhooks with signature verification and replay protection.
- [ ] Add CI for typecheck, lint, tests, build, migration checks, and dependency/security scanning.
- [ ] Create a release checklist, rollback procedure, incident contacts, and support runbook.
- [ ] Seed production only with approved business data; remove demo records and test recipients.
- [ ] Perform a full UAT with real owner/operations workflows and obtain sign-off.
- [ ] Monitor the first production week and review errors, delivery failures, AI usage, and user feedback.

## Recommended completion order

1. Rotate credentials and lock down repository/deployment secrets.
2. Finalize product scope, roles, currency, lifecycle, payment, and communication decisions.
3. Implement authentication, authorization, RLS policies, and audit logging.
4. Reconcile the canonical database schema with the current UI and make core order/payment/work-order flows durable.
5. Complete email production setup and WhatsApp integration, if in launch scope.
6. Wire the customer-facing agent only after identity verification and privacy controls are ready.
7. Add automated tests, observability, backups, CI, staging, and deployment controls.
8. Run UAT, remove demo/test configuration, and launch with a rollback plan.

## Current verification snapshot

- `npm run typecheck`: passes.
- `npm run lint`: fails with 20 errors and 41 warnings, primarily explicit `any` usage and unused imports/variables.
- `npm run build`: currently blocked in this environment because `next/font` cannot fetch Inter and Geist Mono from Google Fonts; self-host the fonts or provide build-time network access.
- Automated unit/browser test suite: not present yet.
- Production readiness: not complete; authentication, authorization, real WhatsApp, durable tasks/workflows, and deployment hardening remain outstanding.
