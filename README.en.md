# CuadraCrew

**Good friends. Fair shares.** · [Español](README.md)

Mi Engineering Lab · by [Sara Camacho](https://github.com/SaraCA77).

A shared expense tracker for friends, couples, trips and households. Create groups, add members, split expenses equally, by exact amounts or weights, and record completed settlements. Balances use integer minor units and stay within a single group currency. Partial payments, corrections, search, pagination, responsive layouts and light/dark themes are supported. No bank connectivity or real payment execution.

The beta includes a fictional demo and account sign-in. Google sign-in requires OAuth credentials. Password recovery, end-to-end verification are pending; versioned legal consent is available.

React/Vite/TypeScript on Vercel; NestJS on Vercel Functions (Railway-compatible); PostgreSQL on Neon. Run npm ci, npm test, npm run build, npm run dev:web. See the Spanish README for configuration. Never commit secrets.

Trip groups support destination, dates, accommodation provider, property name and notes. Accommodation payments are recorded separately as expenses. Google sign-in uses an independent OAuth client and basic identity scopes only.

- Bulk selection and deletion of expenses or settlements, with in-app confirmation and balance recalculation. When deleting expenses, users may also explicitly select settlement records to remove; payments are not assumed to belong to individual expenses.

## Payment teams

Create optional teams of two or more participants (couples, families or friends) and designate one payment representative. Expenses can be split equally per person or per team; individual allocations and actual transfers are retained. Settlement suggestions consolidate team balances. The owner manages teams before combined settlements are recorded. Reports remain individual and may reflect internal team balances.

## Group lifecycle and personal reporting

- Trip planning or quick settlement mode; up to three pinned groups per account, a paginated group directory (three unpinned groups per page on desktop and two on smaller screens), search, filters and a collapsible list.
- Read-only closed groups, with double confirmation for outstanding balances.
- Monthly personal reports by currency: own share, advances, reimbursements and outstanding balance.
- Public accommodation links with URL-derived details; no private reservation or live price retrieval.

## Collaborative planning
Trip lifecycle and financial status are computed separately. Shared budgets, categorized link proposals, user-entered prices including transport, per-person comparison, location notes, tasks and in-app reminders. No scraping, live price or safety verification, bookings, push or email reminders. [Terms and privacy (Spanish)](https://cuadracrew.vercel.app/legal.html); versioned consent is recorded by the API.

Proposal import detects provider, dates, guests and URL-derived title suggestions. Local ES/EN OCR or pasted text suggests explicitly labeled totals in the group currency. Optional authorized cover thumbnails (up to five per group) and on-demand sandboxed official Airbnb embeds are supported. Colombian and international Airbnb embed codes are accepted for matching listing IDs, with visible title, city, rating and room details suggested. Missing prices can be saved as pending and edited later; they are excluded from ranking and estimated totals. No scraping, live pricing or unapproved generic metadata fetching.

## Profile and account deletion
Open the profile from the sidebar name or header avatar. Account creation date comes from PostgreSQL. Permanent deletion requires two confirmations, email and current password (or recent Google sign-in). Deletes the account, owned groups, membership access, preferences and login grants; records in other owners’ groups and provider-retained backups may remain. Deleted-account tokens no longer authorize API requests. Test against a disposable real account before expanding the beta.

Password-authenticated accounts can change their password from the profile using the current password and confirmation of the new one (at least 10 characters). Old sessions are invalidated using a version derived from the password hash. Google users manage their credentials with Google. This update also invalidates legacy password-account tokens without the version.
