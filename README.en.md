<div align="center">

<img src="apps/web/public/favicon.svg" width="84" alt="CuadraCrew" />

# CuadraCrew

**[Live web app (beta) — cuadracrew.vercel.app](https://cuadracrew.vercel.app/)**

**Shared expense management**

*Good friends. Fair shares.*

[🇨🇴 Español](README.md) · **🇬🇧 English**

[Try the demo](https://cuadracrew.vercel.app/) · [Terms & privacy (Spanish)](https://cuadracrew.vercel.app/legal.html) · [Roadmap](docs/ROADMAP.md) · [Engineering context](docs/CONTEXT.md)

**Mi Engineering Lab — developed by [Sara Camacho](https://github.com/SaraCA77)**

</div>

## About

CuadraCrew helps friends, couples, families, housemates and travelers organize shared expenses, understand individual shares and settle their balances. The name combines the Spanish *cuadrar cuentas* (settle accounts) and *crew* (group). A beta portfolio project with Spanish/English, light/dark themes and responsive layouts.

It is not a bank or wallet: no bank connections, real payment processing, bookings or external payment verification.

## Features

| Area | Capabilities |
|---|---|
| Account and profile | Email/password signup and login, Google sign-in, versioned legal consent, profile, account creation date, password change and account deletion. |
| Groups | Trips, household, couple, friends or other; temporary invitations, owner/member roles, independent lifecycle and financial states. |
| Directory | Newest first, search, status filters, up to three pinned groups, pagination (3 unpinned groups per wide desktop page, 2 on smaller screens), collapsible list. |
| Expenses | Payer, amount, date, category and selected participants; split equally per person or team, exact amounts or weights. |
| Payment teams | Couples, families or other teams of at least two members, a designated representative for payments and receipts; consolidated balances with individual allocations preserved. |
| Settlements | Simplified net transfer suggestions, user-recorded partial payments, history, copyable summaries and recalculated balances. |
| Record management | Expense editing, bulk expense and settlement deletion with in-app confirmation; close, reopen and delete a group as owner. |
| Travel planning | Full planning or quick settlement mode, destination, dates, accommodation, budget, comparable proposals, checklist and reminders. |
| Other account types | One-off and monthly payment plans, shared loans, installments, manually recorded payments and additional principal repayments. |
| My expenses | Individual monthly currency reports, group/person, month/year filters, advances, reimbursements, payments, month-end balances, six-month history and tips. |
| Demo | No account required, fictional names and data, temporary changes with no database persistence. |

## How it works

1. Create a group and add participants (aliases).
2. Optionally create payment teams under **Members**, choose their participants and payment representative.
3. Record the expense, its payer, amount and split.
4. Review balances and suggested transfers; record payments that actually occurred.
5. Close when settled or explicitly confirm closing with outstanding balances. Reopen when needed.

### Splitting and balances

One currency per group (COP, USD, EUR, MXN, CLP, PEN or BRL). Values are stored in integer minor units; COP and CLP use whole units, others allow cents. Deterministic rounding preserves the total. Currencies are neither converted nor combined.

Example: Elena and Mateo are a team; Lucía settles individually. A COP 90,000 expense split equally **per person** assigns COP 30,000 to each person (COP 60,000 to the team). Splitting equally **per team** assigns COP 45,000 to the team (divided between selected members) and COP 45,000 to Lucía.

Individual balance = expenses paid − own share + settlements sent − settlements received. Suggestions consolidate team balances and reduce unnecessary transfers, without guaranteeing a globally minimal count. The owner configures teams before recording combined payments; teams are locked while combined settlements exist. A participant can belong to at most one team. Reports retain individual transactions and may show internal team balances.

Deleting a settlement does not reverse a bank transfer. When deleting expenses, explicitly select any settlements to delete; they are not assumed to be linked to particular receipts.

### Planning and proposals

- Lifecycle is calculated separately from financial status; trip dates drive planning, active and finished states.
- Budget, selected estimates and actual expenses are shown separately. Selecting a proposal never creates an actual expense.
- Compare user-entered total costs, transport and per-person cost. Locations, distances and reviews are informational; safety and availability are not verified.
- Household, couple and friend payment plans allow installments and recorded principal repayments; they do not recalculate bank interest or execute payments.
- In-app reminders for dates, deadlines and balances; no scheduled email or push notifications.

### Accommodation and proposal import

Compatible public Airbnb/Booking URLs suggest provider, dates, guests and a title from the link. No private reservations or live price retrieval. Authorized official Airbnb embed codes accept Colombian and international domains, validate matching listing IDs, suggest visible details and load an isolated preview on demand. Pasted HTML is never executed.

Local Tesseract Spanish/English OCR or pasted text suggests explicit totals and reviewable details in the group currency. Original screenshots are not stored. Optional authorized thumbnails are limited to five per group (9,000 characters each). Unknown prices can be saved as pending and are excluded from rankings and estimates. No scraping, live pricing APIs or generic photo retrieval.

## Architecture

```mermaid
flowchart LR
    U[Web / mobile user] --> W[React + Vite · Vercel]
    W --> A[NestJS REST API · Vercel Functions]
    A --> P[(PostgreSQL · Neon)]
    W --> G[Google Identity Services]
    G --> A
    W --> O[Tesseract OCR · browser]
```

| Component | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, Lucide, CSS |
| Backend | NestJS 11, TypeScript, Express, JWT, Zod, Helmet, throttling |
| Persistence | PostgreSQL, Prisma ORM 6, SQL migrations |
| Identity | Google Identity Services and local scrypt password hashing |
| OCR | Tesseract.js 6, Spanish/English models served with the web app |
| Infrastructure | Separate Vercel web/API projects, Neon PostgreSQL; Railway-compatible API |
| Quality | Node test runner, TypeScript, Vite and GitHub Actions |

```text
cuadracrew/
├── apps/
│   ├── api/            # NestJS, Prisma, authentication, groups, Vercel handler
│   └── web/            # React, expenses, balances, planning, OCR, profile
│       ├── public/     # Favicon and legal document
│       ├── src/        # Components and domain logic
│       └── tests/      # Automated tests
├── docs/               # Context and roadmap
├── .github/workflows/  # CI
├── package.json        # Workspaces and scripts
└── package-lock.json
```

## Local development

Requirements: Node.js 22+, npm, Git and a separate development PostgreSQL database (local or Neon).

```bash
git clone https://github.com/SaraCA77/cuadracrew.git
cd cuadracrew
npm ci
# Demo without an API:
npm run dev:web
```

For account access and persistence:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
# Set DATABASE_URL, DIRECT_URL and WEB_ORIGIN in apps/api/.env.
# Generate a unique JWT_SECRET (at least 32 characters):
openssl rand -hex 32
# Store it only in apps/api/.env.
# In apps/web/.env: VITE_API_URL=http://localhost:3000/api
npm run build -w apps/api
npm run db:migrate
npm run dev:api
# In a second terminal:
npm run dev:web
```

- Web: http://localhost:5173
- API: http://localhost:3000/api
- Health check: http://localhost:3000/api/health

The demo needs no API. Email/password login requires PostgreSQL. Google requires its own OAuth client and a same-origin proxy for identity routes; the default Vite server does not configure that proxy. Use a configured environment for Google testing. Never test with the production database.

## Environment variables

Manage production configuration in the respective Vercel projects. Never commit .env files, database credentials, secrets or tokens.

### Backend (Vercel API)

| Variable | Purpose | Classification |
|---|---|---|
| DATABASE_URL | PostgreSQL pooled connection | Secret |
| DIRECT_URL | Direct connection for migrations | Secret |
| JWT_SECRET | JWT signing secret, at least 32 characters | Secret |
| WEB_ORIGIN | CORS origins; canonical Google origin first | Configuration |
| GOOGLE_CLIENT_ID | Public OAuth web client ID, optional | Public |
| PORT | Local HTTP port | Configuration |

Current Google sign-in validates ID tokens and does not use GOOGLE_CLIENT_SECRET or GOOGLE_REDIRECT_URI, although they appear in the historical example.

### Frontend (Vercel web)

| Variable | Purpose |
|---|---|
| VITE_API_URL | Public API base URL, including /api |

The public Google client ID is obtained from GET /auth/options. VITE_GOOGLE_CLIENT_ID appears in the historical example but is unused. All VITE_ variables are public.

## Authentication, access and privacy

- Local passwords use scrypt and two-hour JWT Bearer sessions. Password changes invalidate previous sessions. Expired sessions require sign-in again; destructive actions are not automatically repeated.
- Google Identity Services requests basic identity (openid, email, profile) only, no Gmail. Authorized JavaScript origin: https://cuadracrew.vercel.app. Exact redirect URI: https://cuadracrew.vercel.app/api/auth/google/callback. Web identity routes must forward to the API for same-origin cookies. Popup validates a temporary nonce; Safari redirects with CSRF validation and a one-time exchange.
- Google accounts are not silently linked to local accounts with the same email; Google users manage credentials with Google.
- Versioned legal consent is recorded. Group access requires valid authentication, consent and authorized membership. Invitation codes expire after 24 hours and are stored as digests; closing invalidates them. Revision checks prevent concurrent overwrites.
- Owners can close/reopen/delete groups; deletion requires additional confirmation when records exist, removes related access and cleans preference references.
- Permanent account deletion requires two confirmations, email and current password or recent Google sign-in. Deletes account, owned groups, access, preferences and login grants; other owners' group records and provider-retained backups may remain.
- [Terms and privacy (Spanish)](https://cuadracrew.vercel.app/legal.html) provides the authorized beta contact.

## Main API

Base prefix /api. Private routes require valid JWT Bearer authentication; group routes require current consent. Zod validates request bodies.

| Method and path | Purpose |
|---|---|
| GET /health | Health check |
| GET /auth/options | Google availability and public client ID |
| POST /auth/register · /auth/login | Local signup/sign-in |
| POST /auth/google/intent · /auth/google/popup | Google popup |
| POST /auth/google/callback · /auth/google/exchange | Redirect and exchange |
| GET /auth/me · POST /auth/consent | Profile and consent |
| POST /auth/change-password · /auth/delete-account | Password change and account deletion |
| PUT /auth/preferences | Pinned groups and personal identity mapping |
| GET /groups · POST /groups | List (up to 100 groups) and create |
| PUT /groups/:id | Revision-checked update including expenses, members, teams, plans and settlements |
| POST /groups/join · /groups/:id/invite | Invitation-based collaboration |
| POST /groups/:id/close · /groups/:id/reopen | Close and reopen |
| POST /groups/:id/delete | Permanent group deletion with confirmation |

## Deployment

- **Web:** [cuadracrew.vercel.app](https://cuadracrew.vercel.app/). Vercel project cuadracrew, apps/web root, Vite, dist output, Node 22; build prepares OCR assets.
- **API:** [cuadracrew-api.vercel.app/api/health](https://cuadracrew-api.vercel.app/api/health). Vercel project cuadracrew-api, apps/api root, api/index.js function. vercel.json defines the /api rewrite and Prisma migration/build command. Review migrations and the target database before deploying the API.
- **Neon:** PostgreSQL isolated from Recurivo; database credentials are backend secrets.
- **CI:** GitHub Actions installs dependencies, runs automated tests and checks both builds. Deploy from main; never publish generated files or credentials.

## Tests and security

```bash
npm test
npm run build
```

Tests cover precise splits, rounding, teams, balances, settlements, directory pagination, reports, payment plans, proposal import, password rules and deletion. Builds are not an end-to-end guarantee: validate access control, concurrency, persistence, mobile OAuth and account deletion with disposable accounts before wider release. Review repository history, dependencies, permissions and hosting configuration before going public. No real user data in the repository or demo.

## Status and roadmap

Beta. Pending: local email verification, Brevo welcome and password recovery, proposal voting, task ownership, opt-in notifications, exports, authorized travel price/location sources and server pagination beyond 100 groups. External availability, import accuracy and location safety are not guaranteed. See [Roadmap](docs/ROADMAP.md).

## Author

**Sara Camacho Albarracín** · Mi Engineering Lab

- [GitHub — SaraCA77](https://github.com/SaraCA77)
- [LinkedIn — Sara Camacho Albarracín](https://www.linkedin.com/in/sara-camacho-albarracin-b267b915a/)

© 2026 CuadraCrew · Copyright by Sara Camacho. This attribution does not grant a code license.
