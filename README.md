# DeskPilot — Frontend (`desk_pilot_f`)

DeskPilot is a customer support (ticketing) system that several companies can use. Customers raise tickets, and the company's agents, team leaders and admins handle them.

This repo is the **web app** (a single-page app). The API lives in [`desk_pilot_b`](../desk_pilot_b).

> **Status:** this is a demo project that runs on a local machine. Everything in the spec is built: company sign-up, customer registration, login, the app layout with a menu for each role, the Users, Categories, SLA and Settings pages for admins, tickets with conversation, attachments and ratings, notifications, live updates, reports, the audit log and the AI help on tickets.

## What users can do

| Role | Main screens |
|---|---|
| **Customer** | Register with the company code, create tickets with photos and files, chat on a ticket, track its status, rate the service |
| **Agent** | Live ticket queue, conversation with internal notes, AI reply drafts and summaries, availability toggle, own stats |
| **Team Leader** | All tickets, reassignment, SLA warnings and escalations, reports, audit log |
| **Company Admin** | Everything a team leader sees, plus staff accounts, categories, SLA targets and company settings |

- Languages: **English, Sinhala and Tamil**.
- **Responsive design:** every screen works on phones and desktops (from 360 px wide).
- **Real-time:** new tickets and messages appear without refreshing the page.

## Tech stack

React 19 + TypeScript · Vite · Tailwind CSS + shadcn/ui · React Router · TanStack Query · React Hook Form + Zod · Axios · STOMP.js · Recharts · i18next (en/si/ta)

## How it works

- **Company:** users type their company code when they log in or register. After login, the JWT identifies the company.
- **API calls:** a single Axios instance in `src/api/` adds the JWT and sends the user back to login when a call returns 401.
- **Server data:** all data from the API goes through TanStack Query hooks (`useTickets`, `useCreateTicket`, …). Components never call Axios directly.
- **Real-time:** STOMP.js connects to `/ws` on the API. Each event marks the matching query as stale, so it refetches.
- **Forms** use React Hook Form with Zod schemas.
- **All text** goes through i18next; there are no hard-coded strings.
- **Styling** is mobile-first Tailwind: base classes for phones, then `sm:`, `md:` and `lg:` for larger screens.

The full design is in [`docs/SPEC.md`](../docs/SPEC.md) and [`docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md).

## Project structure

```
src/
├── api/              # axios.ts (the single instance), one file per resource, types
│   └── hooks/        # TanStack Query hooks: useMe, useLogin, useTickets, ...
├── auth/             # Session (token) and route guards
├── pages/            # One folder per area: public, tickets, admin, reports
├── components/       # Layouts and shared components
│   └── ui/           # Basic controls in shadcn/ui style: button, text-field, ...
├── realtime/         # STOMP.js client, subscriptions → query invalidation
├── i18n/             # i18next setup, locales/ (en.json, si.json, ta.json)
└── lib/              # Navigation per role, validation rules, helpers
```

## Getting started

### Prerequisites
- Node.js and npm
- The backend (`desk_pilot_b`) running on `http://localhost:8080`

### 1. Install
```bash
npm install
```

### 2. Run
```bash
npm run dev
```
Open `http://localhost:5173`. The API only accepts requests from this port. To try the app with sample data, click a role under **Demo logins** on the login page. It fills in the form.

To use another API with `npm run dev`, set `VITE_API_BASE_URL` in `.env.development.local` (the default is `http://localhost:8080/api/v1`).

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check and build into `dist/`, for the online API set in `.env.production` |
| `npm run preview` | Serve the build locally |
| `npm run lint` | Run ESLint |

## Contributing

- Create every branch from `development`: `feat/<feature_name>`, `fix/<bug_name>`, `chore/<task_name>`.
- Write commit messages in the [Conventional Commits](https://www.conventionalcommits.org/) format and keep each commit small.
- Merge into `development` first. `main` holds the stable version.
- Check every screen you change on a phone width (360 px) and a desktop width, in all three languages.
