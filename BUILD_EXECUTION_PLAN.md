# Febonic Build Execution Plan

This is the simplified execution plan for the dashboard, Shopify site bot, WhatsApp agent, and email automation. Do not build all channels at the same time. Finish one complete workflow before expanding.

## The first task

### Task 0 — Secure the sandbox and freeze the scope

- [ ] Rotate the credentials currently present in `.env.local`.
- [ ] Confirm `.env.local` is ignored and no secret is committed.
- [ ] Confirm the Supabase project being used is sandbox/test data only.
- [ ] Ensure every notification job checks consent before any send.
- [ ] Keep all WhatsApp and email sends in simulation mode.
- [ ] Decide the first customer workflow: recommended choice is **site-bot custom-furniture enquiry**.
- [ ] Define the first release channels: Shopify site bot, internal dashboard, and email/WhatsApp human handoff.

Done means: no real customer can receive an automated message, no secret is exposed, and the first workflow is agreed.

## Phase 1 — Shared data and security foundation

- [ ] Verify Supabase migrations and tables in the sandbox.
- [ ] Confirm the dashboard reads real sandbox orders, customers, products, urgent requests, and notification jobs.
- [ ] Reconcile legacy order fields with canonical lifecycle fields.
- [ ] Add server-side validation for all API inputs.
- [ ] Replace client-generated IDs with database-generated IDs.
- [ ] Add consent fields for email and WhatsApp separately.
- [ ] Add idempotency keys to notification jobs.
- [ ] Add staff authentication and roles before production access.
- [ ] Verify RLS and server-side authorization.

Done means: the database is the source of truth, sandbox data is visible in the dashboard, and no browser request can bypass authorization.

## Phase 2 — Internal dashboard completion

- [ ] Make leads durable: create, assign, follow up, convert, close.
- [ ] Make urgent requests durable: create, prioritize, approve, reject, resolve.
- [ ] Add owner approval for delivery exceptions and other high-impact actions.
- [ ] Make communication logs reflect real notification-job status.
- [ ] Add a customer-agent inbox for conversations, leads, appointments, and handoffs.
- [ ] Fix lint errors and add basic API/domain tests.

Done means: a staff member can see and action every customer request from the dashboard.

## Phase 3 — Shopify site bot MVP

- [ ] Create a Shopify custom app for the Febonic store.
- [ ] Build a Shopify theme app embed for the floating chat widget.
- [ ] Add a public HTTPS backend route: `/api/shopify-agent/message`.
- [ ] Add session creation and message persistence in Supabase.
- [ ] Add approved product and policy knowledge.
- [ ] Implement product/category questions.
- [ ] Implement custom-furniture enquiry collection.
- [ ] Require customer confirmation before creating a lead.
- [ ] Save the lead in Supabase and display it in the dashboard.
- [ ] Add human handoff to WhatsApp/email.

Done means: a visitor can ask for furniture help, submit a confirmed enquiry, and the team can see and follow up on it.

## Phase 4 — Email automation

- [ ] Keep order confirmation and status-update messages in test mode.
- [ ] Build approved templates.
- [ ] Trigger emails from notification jobs, not frontend actions.
- [ ] Check consent and transactional/marketing classification.
- [ ] Record provider ID, status, failure reason, and attempts.
- [ ] Add idempotency and safe retries.
- [ ] Verify the production email domain only after sandbox testing passes.

Done means: one order event creates one correctly addressed, traceable email job with no duplicate sends.

## Phase 5 — WhatsApp order support

- [ ] Create/configure the official WhatsApp Business Platform integration.
- [ ] Add webhook verification and inbound message handling.
- [ ] Verify customer identity before showing order details.
- [ ] Implement order status lookup from Supabase.
- [ ] Return only status, delivery date, and tracking data allowed for that customer.
- [ ] Add urgent delivery request creation.
- [ ] Notify the owner/team without promising a changed delivery date.
- [ ] Add delivery/read/failure status updates.

Done means: a verified customer can ask about an order, receive accurate information, and escalate an urgent issue without the agent making promises.

## Phase 6 — Shopify bot expansion

- [ ] Add Shopify product synchronization/webhooks.
- [ ] Add consultation and appointment requests.
- [ ] Add service, warranty, installation, repair, and delivery issue workflows.
- [ ] Add customer order tracking for logged-in and guest customers.
- [ ] Add OTP or equivalent guest verification.
- [ ] Add conversation summaries and team assignment.
- [ ] Add rate limiting and abuse protection.

Done means: the site bot handles the main pre-sale and post-sale journeys safely.

## Phase 7 — Production readiness

- [ ] Create separate staging and production environments.
- [ ] Add CI for typecheck, lint, tests, build, and migrations.
- [ ] Add browser tests for the main workflows.
- [ ] Self-host fonts or make the production build independent of network font downloads.
- [ ] Add error tracking, logs, monitoring, backups, and alerts.
- [ ] Configure domains, HTTPS, webhooks, email DNS, and provider credentials.
- [ ] Remove demo data and test recipients from production.
- [ ] Run staff UAT and approve launch.
- [ ] Prepare rollback and incident procedures.

Done means: the system can be launched, monitored, and safely rolled back.

## What not to do yet

- [ ] Do not build voice agents.
- [ ] Do not build image recognition.
- [ ] Do not let AI change delivery dates, cancel orders, or issue refunds automatically.
- [ ] Do not send real WhatsApp/email messages from sandbox data.
- [ ] Do not create a second notification system in the frontend if Supabase notification jobs already exist.
- [ ] Do not expose Supabase secret keys, Shopify Admin tokens, or AI keys in Shopify JavaScript.

## Recommended immediate development sequence

1. Complete Task 0.
2. Verify the sandbox dashboard and notification queue.
3. Build the Shopify custom-furniture enquiry vertical slice.
4. Add the dashboard inbox for that enquiry.
5. Test the entire flow with fictional data.
6. Add email and WhatsApp handoff only after the flow is reliable.
7. Add order tracking and service workflows after customer identity verification is complete.
