# Febonic Operations Dashboard

Febonic is an internal operations workspace for a bespoke furniture business. It brings orders, customers, products, urgent requests, communications, and AI-assisted operations into one dashboard.

## Current MVP

- Supabase-backed workspace data and mutations
- Operations overview with production, delivery, and urgent-request visibility
- Order, customer, product, urgent-request, and communication workflows
- `/agents`: live owner/operations agent entry point
- `/agent`: model-backed workspace agent with read tools and confirmation-gated writes
- Server-side Resend email delivery for order-status notifications and confirmed agent emails
- Responsive desktop and mobile dashboard shell

The WhatsApp and Email agent rollout still needs provider credentials and production approval rules. The UI should remain approval-gated until those are configured.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. Keep all server keys in `.env.local`; never commit them or expose them through `NEXT_PUBLIC_*` variables.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```

There is no automated unit or browser test suite yet. Manual smoke test: load the dashboard, verify the data status banner clears, update an order, refresh, open `/agents`, and ask the live agent a workspace question.

## Integration readiness

- Supabase is the source of truth for workspace records.
- The live agent calls `/api/agent`, keeping model and database credentials server-side.
- Writes and outbound email require explicit confirmation in the UI.
- WhatsApp Business provider setup, authentication, role permissions, and production deployment remain external rollout steps.
