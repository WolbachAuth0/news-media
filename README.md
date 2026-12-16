# The Signal0

A Wired-style online magazine built to demonstrate Auth0's **Anonymous Sessions**
and standard authentication powering a graduated, metered-paywall reading
funnel:

- **Anonymous guests** (tracked via Auth0 Anonymous Sessions, not client-side
  state) get **2 free article reads**.
- **Logged-in readers** get **5 reads**, and their prior guest reads carry
  over on login.
- A mocked **Subscribe** action removes the cap entirely.
- Logged-in readers can also bookmark articles and leave comments.

The magazine has five fixed sections — Technology, Business, Culture,
Science, and Security — seeded with Lorem Ipsum articles. This is a sales
engineering demo, not a real publication; the audience is Auth0 Solutions
Engineers, Account Executives, and prospective customers evaluating this
pattern.

See `PRD.md` for the full product requirements and a dated log of what was
implemented in each build phase.

## Build status

This app is being built in phases; **phases 1–5 are complete**, phases 6–11
are not yet implemented:

| Phase | Area | Status |
|---|---|---|
| 1 | Scaffold (Nuxt 4, Tailwind, Pinia, Supabase client, Auth0 module) | Done |
| 2 | Supabase schema + seed data | Done |
| 3 | Standard Auth0 login (`/auth/login`, `/auth/callback`, `/auth/logout`) | Done |
| 4 | Public catalog (categories, article list/detail) | Done |
| 5 | Anonymous Sessions (guest token minting, dual-mode bearer auth) | Done, pending tenant entitlement — see below |
| 6 | Metered reading (the core paywall feature) | Not started |
| 7 | Bookmarks | Not started |
| 8 | Comments | Not started |
| 9 | Mocked subscribe | Not started |
| 10 | Guest → account read-count carryover on login | Not started |
| 11 | Polish pass | Not started |

Until phase 6 lands there is no paywall yet — articles are browsable but the
metered "read" action doesn't exist.

## Tech stack

- **Framework:** Nuxt 4 (Vue 3 Composition API, `<script setup>`), TypeScript strict mode
- **UI:** Tailwind CSS + Nuxt UI
- **State:** Pinia
- **Validation:** Zod
- **Database:** Supabase (Postgres), accessed server-side only via `@supabase/supabase-js`
- **Auth:** Auth0, via `@auth0/auth0-nuxt` (server-side session login) plus
  direct-from-browser Anonymous Sessions token minting for guests

## Prerequisites

- Node.js 20 LTS or newer
- An Auth0 tenant
- A Supabase project

## 1. Install dependencies

```bash
npm install
```

## 2. Provision Supabase

Create a Supabase project, then run the schema and seed data against it
(via the SQL editor in the Supabase dashboard, or `psql`/the Supabase CLI):

```bash
# apply the table/RPC definitions
supabase/schema.sql
# load the five categories + seed articles
supabase/seed.sql
```

The app connects with the **service role key only** — all writes happen
server-side, and Row Level Security is enabled with no policies (default
deny), so the service role client is the sole path to the data.

## 3. Set up Auth0

This app needs **two** Auth0 applications and one custom API — see
[`README-auth0-setup.md`](./README-auth0-setup.md) for the full walkthrough,
including the `client-grants` API calls required for Anonymous Sessions.

**Important:** Anonymous Sessions (beta) also requires a tenant-level
entitlement that is not self-serviceable from the Dashboard or Management
API — you must contact Auth0 Support/your account team to have it enabled.
Until that lands, `/anonymous/token` will 403 and the guest-metering flow
can't be exercised end-to-end; everything else in the app works without it.

## 4. Configure environment variables

Copy the example file and fill in your own values:

```bash
cp .env.example .env
```

| Variable | Purpose |
|---|---|
| `NUXT_AUTH0_DOMAIN` / `NUXT_AUTH0_CLIENT_ID` / `NUXT_AUTH0_CLIENT_SECRET` | Standard login application (confidential, Regular Web Application) |
| `NUXT_AUTH0_SESSION_SECRET` | Encrypts the login session cookie — generate with `openssl rand -hex 64` |
| `NUXT_AUTH0_APP_BASE_URL` | Must match the app's deployed/local origin, no trailing slash |
| `NUXT_AUTH0_AUDIENCE` | Identifier of the custom API used to validate bearer tokens on `/api` routes |
| `NUXT_SUPABASE_URL` / `NUXT_SUPABASE_SERVICE_ROLE_KEY` | Supabase project connection (server-side only) |
| `NUXT_PUBLIC_ANONYMOUS_SESSIONS_DOMAIN` / `..._CLIENT_ID` / `..._AUDIENCE` | Separate public Auth0 application used only to mint guest tokens directly from the browser — see `README-auth0-setup.md` |

All `NUXT_PUBLIC_*` variables are shipped to the browser by design — the
Anonymous Sessions mint call is never proxied through this app's server.

## 5. Run the dev server

```bash
npm run dev
```

The app is available at `http://localhost:3000`.

## Other commands

```bash
npm run build       # production build
npm run preview     # locally preview the production build
npm run typecheck   # nuxi typecheck
npm run lint         # eslint .
```

## Deploying

There is no deployment configuration checked into this repo yet (no
`vercel.json`/`Dockerfile`/platform-specific config). To deploy:

1. Provision Supabase and Auth0 as described above against production
   values (separate tenant/project from local dev, if you want isolation).
2. Build with `npm run build` and deploy the resulting Nitro output to any
   Node-capable host (see the
   [Nuxt deployment docs](https://nuxt.com/docs/getting-started/deployment)
   for platform-specific presets).
3. Set all variables from the table above as real environment variables on
   the host — never commit `.env`.
4. Update the Auth0 application's **Allowed Callback URLs** and **Allowed
   Logout URLs** to include your production origin (in addition to, or
   instead of, `http://localhost:3000`).
5. Update `NUXT_AUTH0_APP_BASE_URL` to the production origin.
6. Note that `.github/workflows/ci.yml` currently still assumes `pnpm`,
   while this project uses npm (`package-lock.json`) — it needs to be
   updated before it will pass.

Given the build-status table above, treat a production deploy today as
publishing a browsable catalog + standard login only — the paywall,
bookmarks, comments, and subscribe features (phases 6–11) aren't built yet.
