# CuadraCrew

**Good friends. Fair shares.** · [Español](README.md)

Mi Engineering Lab · by [Sara Camacho](https://github.com/SaraCA77).

A shared expense tracker for friends, couples, trips and households. Create groups, add members, split expenses equally, by exact amounts or weights, and record completed settlements. Balances use integer minor units and stay within a single group currency. Partial payments, corrections, search, pagination, responsive layouts and light/dark themes are supported. No bank connectivity or real payment execution.

The beta includes a fictional demo and account sign-in. Google sign-in requires a public Google OAuth client ID, not a client secret. Password recovery, end-to-end verification, account deletion and legal documents are pending.

React/Vite/TypeScript on Vercel; NestJS on Vercel Functions (Railway-compatible); PostgreSQL on Neon. Run npm ci, npm test, npm run build, npm run dev:web. See the Spanish README for configuration. Never commit secrets.

Trip groups support destination, dates, accommodation provider, property name and notes. Accommodation payments are recorded separately as expenses. Google sign-in uses Google Identity Services, with a nonce-bound popup or a Safari/iOS redirect and server-side token verification. Authorize the web origin https://cuadracrew.vercel.app and callback https://cuadracrew.vercel.app/api/auth/google/callback. No Gmail access is requested.
