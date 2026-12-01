# Febonic Admin Dashboard — Project Context

> Last verified: 2026-11-29. This file describes the implementation as it exists today, not an aspirational design.

## 1. What this is

Febonic is an internal operations dashboard for a premium bespoke furniture business. It manages orders, customers, products, urgent client requests, communications, business settings, and AI-assisted operations.

The app has a Next.js frontend backed by Supabase. The browser loads workspace records through `/api/supabase-data`; mutations are sent back through the same route. The app shows a visible sync/error banner while data is loading or when the backend is unavailable.

Authentication and role-based access are not implemented yet. The current UI uses the hard-coded demo owner identity (`febnoic_owner`).

## 2. Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js `16.4.6` App Router |
| React | `19.3.0` |
| Language | TypeScript `^5`, strict mode |
| Styling | Tailwind CSS `4.3.3`, CSS-first config |
| UI kit | shadcn CLI style `base-nova`, built on `@base-ui/react` |
| Data | Supabase via `@supabase/supabase-js` |
| AI | Server-side OpenAI Responses API through `/api/agent` |
| Supabase tooling | Project-scoped Supabase MCP server for Codex; Supabase Agent Skills installed under `.agents/skills/` |
| Email | Resend server-side API for configured outbound email |
| Icons | `lucide-react` |
| Charts | `recharts` |
| Fonts | Inter via `next/font/google` |
| Linting | ESLint `^9` with `eslint-config-next` |
| Tests | No automated unit or browser suite yet |

Unused `@radix-ui/*` packages remain in `package.json`; generated UI files use `@base-ui/react` instead.

### Next.js version warning

`AGENTS.md` warns that this Next.js version differs from training-data knowledge. Before changing framework-level code, read the bundled docs in `node_modules/next/dist/docs/`. `next.config.ts` enables Cache Components, Partial Prefetching, and the Tailwind Turbopack loader.

## 3. Commands

```bash
npm run dev        # start the development server
npm run build      # production build
npm start          # serve the production build
npm run lint       # run ESLint
npm run typecheck  # run tsc --noEmit
```

`.env.example` documents required environment variables. `.env.local` is ignored and must never be committed.

## 4. Project structure

```text
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   ├── overview/page.tsx
│   ├── operations/page.tsx          # daily command center
│   ├── agents/page.tsx             # WhatsApp + Email agent demo hub
│   ├── agent/page.tsx              # live owner/operations agent chat
│   ├── orders/page.tsx
│   ├── customers/page.tsx
│   ├── products/page.tsx
│   ├── urgent-requests/page.tsx
│   ├── communications/page.tsx
│   ├── settings/page.tsx
│   └── api/
│       ├── agent/route.ts          # model, workspace tools, confirmation flow
│       ├── supabase-data/route.ts  # workspace reads and mutations
│       └── order-status-email/route.ts
├── components/layout/              # DashboardLayout, Sidebar, TopNav
├── components/overview/            # Overview widgets
├── components/ui/                  # Base UI primitives
├── context/FebonicContext.tsx      # app-wide workspace state and toasts
├── data/                           # fallback/demo seed data
├── lib/supabase/client.ts
└── types/index.ts
```

Path alias: `@/*` → `./src/*`.

## 5. App shell and routing

`src/app/layout.tsx` wraps every route in `DashboardLayout`, which:

- Provides `FebonicProvider`.
- Renders the collapsible sidebar and global top navigation.
- Shows the workspace data loading/error banner.
- Renders content inside a scrollable responsive main area.

Routes and sidebar labels:

| Route | Purpose |
| --- | --- |
| `/overview` and `/` | Executive operations overview |
| `/operations` | Daily command center: briefing, tasks, production, delivery, customer timeline |
| `/agents` | WhatsApp and Email agent demo workflows |
| `/agent` | Live model-backed owner/operations workspace agent |
| `/orders` | Order management |
| `/customers` | Customer directory |
| `/products` | Product catalogue |
| `/urgent-requests` | Urgent request queue |
| `/communications` | Communication and notification log |
| `/settings` | Business profile, team, notification, WhatsApp, and email settings |

Global search in `TopNav` writes to context and submits to `/orders?search=<query>`.

## 6. Data and state management

`src/context/FebonicContext.tsx` is the client-side store. It loads live data from `/api/supabase-data` on mount and exposes:

- `orders`, `customers`, `products`, `urgentRequests`, `communications`
- `settings`
- `searchQuery`
- `isLoading` and `dataError`
- mutation actions for each workspace entity
- toast notifications

Mutations update local state immediately and persist to Supabase through the API route. The context maps database rows into the frontend domain types and maps frontend mutations back into database column names.

The seed files in `src/data/` remain useful as reference/demo data, but Supabase is the runtime source of truth when configured.

### Current seed/reference volume

- 12 orders (`ORD-001`…)
- 10 customers (`C001`…)
- 8 products (`P001`…)
- 6 urgent requests (`UR-001`…)
- 10 communications (`COM-001`…)

Dates are set in Oct–Dec 2026. The demo owner is `febnoic_owner` (`ahmed@febonic.com`).

## 7. AI agent architecture

### Live agent (`/agent`)

The chat sends requests to `/api/agent`. The route:

- Keeps the OpenAI API key and Supabase secret server-side.
- Supports owner and operations instruction modes.
- Uses read tools for workspace summaries, orders, customers, and urgent requests.
- Supports confirmation-gated writes for orders, customers, urgent requests, and email.
- Never applies a write without an explicit `confirmedAction` request from the UI.
- Returns a confirmation card before any write or outbound email.

### Channel demos (`/agents`)

The Agents section demonstrates the intended WhatsApp and Email workflows:

1. Customer sends an inbound message.
2. Agent reads customer/order context.
3. Agent drafts a channel-appropriate response.
4. Team approves the draft.
5. UI simulates sending and records the step visually.

No WhatsApp message is sent from the demo page. Real WhatsApp Business integration still requires provider credentials, templates, webhook handling, and production approval rules.

### Customer support agent

The Febonic Living customer-support assistant prompt has been prepared for the Codex Agents surface. It is intended to support three customer journeys:

1. Track an order after verifying the order number and customer contact details.
2. Submit a service request for repair, installation, warranty, returns, delivery, or product issues.
3. Check availability and book a design, custom-furniture, showroom, or measurement appointment.

The assistant must use approved tools and knowledge only, ask for one item at a time, require confirmation before submissions or bookings, avoid exposing internal data, and always offer human handoff. The prompt is not yet wired to production tools or customer-facing channels.

### Supabase MCP and Agent Skills

Codex is configured with the hosted Supabase MCP server scoped to project `mwgseibdjjfijmrrrtty`. The connection uses OAuth rather than a personal access token. The installed skills are:

- `.agents/skills/supabase` for Supabase platform, CLI, MCP, and application integration work.
- `.agents/skills/supabase-postgres-best-practices` for database schema, RLS, migrations, indexes, and query changes.

Keep the MCP connection project-scoped and use read-only/restricted feature settings when working with production data.

## 8. Page features

### Overview (`/overview`)

- Total orders, in-production, shipped/delivered, and urgent-pending metrics.
- Orders-by-status chart.
- Urgent requests, recent orders, upcoming deliveries, and activity timeline.

### Operations (`/operations`)

- Daily briefing derived from urgent requests, overdue orders, and open tasks.
- Session-level tasks and approvals with add/complete interactions.
- Delivery watchlist with links into order details.
- Production board grouped by Pending, In Production, Quality Check, and Ready for Delivery.
- Customer timeline combining orders and communication records.
- Tasks are currently session-level; durable task storage and team assignment are still pending.

### Orders (`/orders`)

- Search, status/urgency/date filters, sorting, pagination, and CSV export.
- Detail drawer with status, delivery, tracking, urgency, and notes editing.
- New order dialog with customer/product selection and calculated total.
- Reads `?search=` and `?selected=<orderId>`.

### Customers (`/customers`)

- Search, city/preference filters, sorting, detail history, lifetime spend, and add/edit flows.

### Products (`/products`)

- Grid/table views, search, category/stock filters, product detail, and add/edit flows.

### Urgent Requests (`/urgent-requests`)

- Summary counts, filtering, detail dialog, status actions, and resolution notes.

### Communications (`/communications`)

- All/WhatsApp/Email/Pending/Delivered/Failed tabs and search.
- Notification log, message preview, retry flow, and simulated notification creation.
- Existing retry/simulate flows are still local UI operations; they do not represent WhatsApp delivery.

### Settings (`/settings`)

- Profile, team, notification, WhatsApp, and email tabs.
- WhatsApp and email settings are configuration surfaces; provider credentials should remain server-only and are not yet fully wired to the UI settings.

## 9. Domain model

Defined in `src/types/index.ts`:

```ts
OrderStatus = 'Pending' | 'In Production' | 'Quality Check'
  | 'Ready for Delivery' | 'Shipped' | 'Delivered' | 'Cancelled'
UrgencyLevel = 'Normal' | 'Urgent'
RequestPriority = 'Low' | 'Normal' | 'High' | 'Critical'
RequestStatus = 'Pending' | 'Approved' | 'Rejected' | 'Resolved'
CommunicationChannel = 'WhatsApp' | 'Email'
CommunicationStatus = 'Delivered' | 'Pending' | 'Failed'
```

Dates are strings (`YYYY-MM-DD` or ISO timestamps), not `Date` objects. Money values are plain numbers and currently formatted as INR (`₹`); the business profile is in Dubai, so currency consistency still needs a product decision.

## 10. Conventions and gotchas

- Interactive pages use `'use client'`; the app is effectively a client-rendered dashboard under a server-rendered root layout.
- Use the `@/` alias for imports.
- Mutations must go through context actions or the server API; do not mutate seed arrays directly.
- Keep model, Supabase secret, Resend, and provider tokens server-only.
- New IDs are still generated naively from array length or `Math.random()` in some UI flows.
- Authentication, authorization, and sign-out are not implemented.
- There is no automated unit or browser test suite.
- Full production build verification may require an environment where Turbopack can open its internal compiler process port.

## 11. Remaining work before production

1. Add authentication and role-based permissions.
2. Rotate any provider keys that have been exposed outside the local environment.
3. Complete WhatsApp Business API integration: credentials, webhooks, templates, delivery status, retries, and opt-in/opt-out handling.
4. Replace simulated communication actions with provider-backed actions and durable logs.
5. Verify a production email domain with Resend and remove test-recipient routing.
6. Decide and centralize business currency formatting (AED vs INR).
7. Add validation and safer ID generation for all create flows.
8. Add unit/integration tests and a browser smoke test suite.
9. Add deployment, monitoring, rate limiting, and audit logging.
10. Remove unused dependencies and address existing lint errors in legacy pages/context.
11. Wire the customer-support assistant to approved order, service-request, appointment, knowledge-base, and human-handoff tools before exposing it to customers.
