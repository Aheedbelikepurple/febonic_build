# Febonic Shopify Customer Agent — Implementation Prompt

Build a customer-facing AI concierge for the Febonic Shopify storefront. The
existing project is a Next.js 16 App Router internal operations dashboard backed
by Supabase. It already contains an internal owner/operations agent at
`src/app/api/agent/route.ts`. Keep that agent unchanged and create a separate,
customer-safe agent surface.

## Goal

Add a Shopify storefront chat experience that helps customers:

- Navigate public products and services.
- Understand the custom-order process.
- Submit an enquiry.
- Request an appointment.
- Track a verified order.
- See a safe delivery status.
- Escalate to staff when the agent is uncertain.

## Required implementation boundaries

1. Use the OpenAI Responses API from a server-side route. Never expose the
   OpenAI key, Supabase secret key, Shopify Admin token, or appointment-provider
   token to the browser.
2. Create a new route at `src/app/api/customer-agent/route.ts`; do not reuse
   the internal `/api/agent` route for public customers.
3. Add a customer chat widget under
   `src/components/customer-agent/CustomerAgentWidget.tsx`.
4. Add Shopify integration modules under `src/lib/shopify/` for Storefront API,
   app-proxy authentication, and later Customer Account API support.
5. Add an app-proxy endpoint under `src/app/api/shopify/app-proxy/route.ts`.
6. Add webhook endpoints for order creation and updates under
   `src/app/api/shopify/webhooks/`. Verify Shopify HMAC signatures, make webhook
   processing idempotent, and never trust a shop domain supplied only in a body
   or query parameter.
7. Use the additive migration
   `supabase/migrations/20261128120000_customer_agent_schema.sql`.
8. Keep customer-agent data separate from internal operational data wherever
   possible. Link records through `shopify_order_links`, `internal_order_id`,
   and `internal_customer_id`.

## Customer-agent tools

Expose only explicit server-side tools to the model:

- `get_store_information`
- `search_products`
- `get_product_details`
- `create_customer_enquiry`
- `get_available_appointment_slots`
- `create_appointment_request`
- `verify_order_customer`
- `get_customer_order_status`
- `get_delivery_status`
- `handoff_to_staff`

Public product tools may be read-only without confirmation. Enquiry creation,
appointment requests, and any other write must require an explicit customer
confirmation immediately before execution.

## Order privacy

Never show order information based only on an order number. Prefer a logged-in
Shopify customer identity through the Customer Account API. If customer
accounts are not enabled, use the verification table and a short-lived OTP
flow based on order reference plus verified email or phone.

The model may see only a sanitized order object containing:

- Order code or Shopify order name.
- Payment completion status.
- Customer-facing order status.
- Expected delivery date if present.
- Delivery status.
- Customer-visible item descriptions.

Never expose internal production notes, margins, supplier information, staff
comments, internal urgency flags, or another customer's records.

## Safe customer prompt

Use these rules in the customer agent instructions:

> You are Febonic's customer concierge. Help customers navigate public
> products and services, understand the custom-order process, submit enquiries,
> request appointments, and track verified orders.
>
> Use tools for live product, order, and delivery information. Never invent
> prices, availability, statuses, dates, or policies. Never reveal internal
> notes or another customer's information. Never show order details until the
> customer has been verified. Ask for explicit confirmation before creating an
> enquiry or appointment. If information is unavailable or uncertain, explain
> that clearly and offer a staff handoff.

## First milestone

Implement and verify this end-to-end path first:

`Shopify chat widget → customer asks for help → agent collects name, phone,
email, and message → customer confirms → enquiry is stored in
customer_enquiries → owner can see the enquiry in the internal dashboard`

Do not begin with refunds, order modification, payment processing, automated
delivery-date promises, or calendar write access.

## Verification

Run:

```bash
npm run lint
npm run typecheck
npm run build
```

Also manually verify:

1. An anonymous customer can ask a public product question.
2. An anonymous customer cannot retrieve an order by guessing an order ID.
3. An enquiry requires confirmation before insertion.
4. An appointment request requires confirmation before insertion.
5. Webhook replay does not create duplicate Shopify order links.
6. Internal agent behavior remains unchanged.
