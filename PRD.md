# Product Requirements Document (PRD)
## Project Name: The Signal — Online Magazine Auth0 Demo Web Application
## Version: 1.0.0 (living document, updated per implementation phase)

---

## 1. Executive Summary & Goals
This is the requirements document for an online magazine web application intended to demonstrate the Auth0 platform. The intended
audience is Auth0 Solutions Engineers, Account Executives, and prospective customers. The application should demonstrate how a
content/media publisher can use Auth0 — specifically **Anonymous Sessions** and standard authentication — to implement a graduated,
metered-paywall reading experience: anonymous visitors get a taste of the content, logging in unlocks more, and a mocked subscription
removes the cap entirely.

### 1.1 Problem Statement
Publishers want visitors to sample content freely (for discoverability and SEO) while still creating a strong incentive to register
and, eventually, subscribe. Today that funnel (anonymous → registered → subscriber) is usually built as bespoke, brittle logic. This
app demonstrates doing it natively on Auth0: anonymous visitors are still real, trackable identities (via Anonymous Sessions) rather
than anonymous blobs of client-side state, so the metering survives page reloads and cleanly hands off to a real account on login.

### 1.2 Product Vision
**The Signal** is a Wired-style online magazine organized into five fixed sections: **Technology, Business, Culture, Science, and
Security**. Articles are populated with Lorem Ipsum body text (unique, realistic-looking titles and unique IDs stand in for real
editorial content, since this is a demo, not a real publication). Visitors can browse headlines and category pages with zero
friction, but reading an article's full body is a metered action: anonymous guests get 2 free reads, logged-in readers get 5, and a
mocked "Subscribe" action removes the limit entirely. Logged-in readers can also bookmark articles and leave comments.

### 1.3 Categories (Locked)
The magazine has exactly five sections, fixed for the lifetime of this demo (not user- or editor-configurable):
1. **Technology**
2. **Business**
3. **Culture**
4. **Science**
5. **Security**

~15-20 seed articles are distributed across these five categories, each with Lorem Ipsum body text, a unique realistic-looking
title, and a unique ID.

---

## 2. Target Audience & Personas
* **Primary (in-app):** Casual readers arriving to browse and read articles — most start as anonymous guests.
* **Secondary (in-app):** Registered readers who've logged in for expanded access, bookmarking, and commenting.
* **Tertiary (in-app):** Subscribers who've upgraded (via the mocked "Subscribe" action) to unlimited reading.
* **Demo audience (real-world):** Auth0 Solutions Engineers, Account Executives, and prospective customers evaluating how Anonymous
  Sessions and standard login can power a metered content-access model.
* **Core Need:** Browse the magazine's catalog of articles and sections with no login required, read articles up to a tracked limit,
  and hit natural, well-motivated prompts to log in (to read more, bookmark, or comment) or subscribe (to remove the cap entirely).

---

## 3. Technical Constraints & Tech Stack
*AI Agent Note: Do not deviate from this stack or introduce alternative state management/styling libraries.*

### 3.1 Project Context
- **Framework:** Nuxt 4 (Vue 3 Composition API, `<script setup>`)
- **Language:** TypeScript (Strict mode enabled)
- **Styling:** Tailwind CSS + Nuxt UI components
- **State Management:** Pinia
- **Validation:** Zod schemas for API and form inputs
- **Database:** Data should be persisted at Supabase. Use `@supabase/supabase-js`.

### 3.2 Commands
- **Dev Server:** `npx nuxi dev`
- **Build:** `npx nuxi build`
- **Type Check:** `npx nuxi typecheck`
- **Lint:** `npx eslint . --fix`

### 3.3 Core Conventions & Rules
- **Auto-imports:** Rely on Nuxt's implicit auto-imports for `composables/`, `utils/`, and Vue/Nuxt lifecycle hooks. Do not write redundant import statements for them.
- **Component Names:** Use multi-word PascalCase for components (e.g., `ArticleCard.vue`).
- **Server Routes:** Place all backend endpoints inside `server/api/`. Use H3 event handlers and validate incoming payload data with Zod.
- **Styling:** Use Tailwind utility classes exclusively; avoid custom inline styles or heavy CSS files unless defining global tokens.
- **Data Fetching:** Data fetched during setup uses `useFetch` or `useAsyncData` so the payload transfers from server to client. `$fetch` is only for event handlers and server routes.
- **Configuration:** Config is `defineNuxtConfig` in `nuxt.config.ts`. Never use `asyncData`, the `fetch` hook, `buildModules`, or the Options API.
- **User Authentication:** Must use the Auth0 platform with `@auth0/auth0-nuxt` for user authentication, and RESTful `/api` endpoints must be secured with OAuth bearer tokens.

### 3.4 File Structure Overview
- `app.vue` – Root component with NuxtLayout and NuxtPage
- `components/` – Reusable UI pieces
- `composables/` – Reusable business logic/state functions
- `server/` – Backend API endpoints and Nitro handlers
- `stores/` – Pinia state stores

---

## 4. Auth Model (cross-cutting, applies to all phases)
- **Guest browsing is first-class:** browsing headlines, category pages, and article metadata (title, byline, teaser) requires **zero
  login**, via Auth0 **Anonymous Sessions** (beta) — every request still carries a real Auth0-issued OAuth bearer token (anonymous or
  authenticated).
- **Metered reading, not metered browsing:** only viewing an article's **full body** counts as a tracked "read." Each read is recorded
  server-side against the caller's `sub` (anonymous or real) — not client-side state — so the limit survives reloads, new tabs, and
  new devices tied to the same identity.
- **Anonymous (guest) limit:** 2 article reads. On the 3rd article-read attempt, the guest is blocked from the body and prompted to log
  in or sign up via Auth0 Universal Login.
- **Logged-in, non-subscribed limit:** 5 total article reads. On the 6th attempt, the reader is prompted with a "Subscribe" action.
- **Subscription is fully mocked:** a single "Subscribe" button flips the user's status to unlimited — no payment UI, no real
  processor, no fake saved cards.
- **Subscribed limit:** unlimited reads.
- **Login required for:** creating/removing **bookmarks**, and posting/deleting **comments**. Both are available to any logged-in
  reader regardless of subscription status — subscription only affects the reading cap.
- **Activity preservation:** when a guest later logs in, their article-read history (rows owned by their anonymous session's `sub`) is
  reassigned to their authenticated `sub`, and those reads **count toward** the new 5-read logged-in allowance (not a fresh reset).

---

## 5. Phase Requirements
*This section is appended to as each implementation phase begins. Each entry captures the concrete, testable requirements for that phase at the time it was implemented.*

### Phase 1 — Project Scaffold (2026-12-15)
**Goal:** Stand up a clean Nuxt 4 project skeleton with every required module registered and configured, so later phases have a working base to build on.

**Requirements implemented:**
1. Initialized a Nuxt 4 project (TypeScript strict mode, `app/` as `srcDir`) via `nuxi init --template ui`, using npm as the package manager.
2. Installed and registered `@nuxt/eslint`, `@nuxt/ui`, `@pinia/nuxt`, and `@auth0/auth0-nuxt` as Nuxt modules; installed `pinia`, `zod`, `@supabase/supabase-js` as plain dependencies (used directly in server/composable code rather than as Nuxt modules).
3. `nuxt.config.ts` registers all four modules and defines `runtimeConfig.auth0` (`domain`, `clientId`, `clientSecret`, `sessionSecret`, `appBaseUrl`, `audience`) and `runtimeConfig.supabase` (`url`, `serviceRoleKey`) — both server-only/private, overridable via `NUXT_AUTH0_*` / `NUXT_SUPABASE_*` env vars per Nuxt's standard convention.
4. `.env.example` documents all 8 required env vars with placeholder values; a local-only `.env` (gitignored) holds working dev-mode placeholders so the server can boot before real Auth0/Supabase credentials exist (Phase 3/2 work).
5. Base directories created: `app/components/`, `app/composables/`, `app/stores/`, `app/layouts/`, `server/api/`, `server/utils/` (empty, `.gitkeep`-marked placeholders for later phases).
6. `app/app.vue` renders `<UApp><NuxtLayout><NuxtPage /></NuxtLayout></UApp>`; `app/layouts/default.vue` has a minimal header (brand wordmark + color-mode toggle), main slot, and footer.
7. `npx nuxi typecheck` and `npx eslint . --fix` both run clean.
8. `npx nuxi dev` boots and serves a placeholder "The Signal0" home page (verified via `curl` returning HTTP 200 with expected content).

**Decisions made during this phase:**
- Scaffolded from Nuxt UI's `ui` template (bundles Tailwind + `@nuxt/ui` + ESLint config out of the box) rather than the bare `minimal` template, then stripped out all template-showcase content (`TemplateMenu`, `CodePanel`, `ColorPicker`, `AppLogo` components, and their SEO/marketing copy in `app.vue`/`index.vue`) to leave a clean slate.
- The `ui` template defaults to pnpm; switched to npm (removed `pnpm-lock.yaml`, `pnpm-workspace.yaml`, and the `packageManager` field in `package.json`) to match the PRD's `npx`-based command conventions and the available local toolchain.
- Pinia stores live at `app/stores/` (not root `stores/`) because `@pinia/nuxt` resolves `storesDirs` relative to the Nuxt `srcDir`, which this project set to `app/`.
- `server/` stays at the repo root (outside `app/`), per Nuxt 4's convention that Nitro server code is never part of `srcDir`.

**Out of scope for this phase:** no Supabase schema/tables, no real Auth0 tenant/application, no auth routes/pages, no article/category data or pages, no composables or stores with actual logic. All of these begin in Phases 2–4.

### Phase 2 — Data Layer (2026-12-15)
**Goal:** Define the full Supabase schema, seed it with demo content, and give server code a typed, service-role-only client to reach it with.

**Requirements implemented:**
1. `supabase/schema.sql` creates all 6 tables (`categories`, `articles`, `article_reads`, `bookmarks`, `comments`, `user_subscriptions`) with `uuid` primary keys (`pgcrypto`'s `gen_random_uuid()`), the FKs and unique constraints from the plan (`articles.slug`/`articles.title` unique; `article_reads` and `bookmarks` unique on `(owner_sub|user_sub, article_id)`), and supporting indexes.
2. Row Level Security is enabled on every table with zero policies — default-deny for the `anon`/`authenticated` roles. The service-role client is the only writer/reader and bypasses RLS entirely; "public browsing" is enforced at the `/api` route layer in later phases, not here.
3. `check_and_record_read(p_owner_sub, p_article_id, p_limit)` — a `plpgsql` function implementing: free re-reads of already-unlocked articles (checked via the `(owner_sub, article_id)` unique constraint), a limit check against the caller's current `article_reads` count, and an `pg_advisory_xact_lock(hashtextextended(owner_sub, 0))` taken before the count-then-insert so concurrent requests from the same caller can't race past the limit.
4. `supabase/seed.sql` inserts the 5 locked categories (technology, business, culture, science, security) and 19 articles (4/4/3/4/4 across categories) with unique titles/slugs and Lorem Ipsum teaser/body text, staggered `published_at` dates. Both inserts are idempotent (`ON CONFLICT ... DO NOTHING` on the unique slug columns), safe to re-run.
5. `server/utils/database.types.ts` hand-authored in the shape of Supabase CLI's generated types (`Tables`/`Views`/`Functions`/`Enums`/`CompositeTypes` under the `public` schema, `Relationships: []` on every table) so it can be swapped for a real generated file later without touching call sites.
6. `server/utils/supabase.ts` exports `useSupabase()`, a lazily-created, module-scoped singleton `SupabaseClient<Database>` built from `runtimeConfig.supabase.url`/`serviceRoleKey` — server-only, never imported from client code.
7. `npx nuxi typecheck`, `npx eslint . --fix`, and a dev-server boot smoke test (`curl` → HTTP 200) all stay clean with the new files in place.

**Decisions made during this phase:**
- Chose an advisory-lock-guarded `plpgsql` function over a bare `SELECT count` + `INSERT`, since the read limit is the feature being demoed and a plain count-then-insert can race under concurrent requests for the same caller.
- `check_and_record_read` is a plain function (not `SECURITY DEFINER`) — unnecessary here since the only caller is the service-role key, which already bypasses RLS regardless of the function's privileges.
- Article/category inserts in `seed.sql` resolve `category_id` via a `SELECT ... FROM categories WHERE slug = ...` subquery rather than hardcoded UUIDs, so the seed file has no dependency on IDs generated by a prior run.
- `article_reads`/`bookmarks`/`comments` cascade-delete when their article is deleted; `articles.category_id` has no explicit `ON DELETE` action since categories are locked and never deleted.

**Out of scope for this phase:** no live Supabase project exists yet — `schema.sql`/`seed.sql` are written correctly per Postgres/Supabase syntax but unverified against a running database (no local `psql`/Docker available in this environment); the user must run both files against a real Supabase project before Phase 6's metering RPC can be exercised end-to-end. No `requireSession`/`requireUser` auth helpers, no `/api` routes, and no pages consuming this data — all begin in Phase 3/4.

### Phase 3 — Standard Auth (2026-12-16)
**Goal:** Wire up Auth0 login/logout for real users via `@auth0/auth0-nuxt`'s built-in session-cookie flow, and add a separate bearer-token validation path for securing `/api` routes, then prove the two are correctly bridged end to end.

**Requirements implemented:**
1. `@auth0/auth0-nuxt`'s built-in routes (`/auth/login`, `/auth/callback`, `/auth/logout`, `/auth/backchannel-logout`) are used as-is — no custom route handlers needed; they're mounted automatically once the module is registered (done in Phase 1) and `runtimeConfig.auth0.*` is populated.
2. `server/utils/auth.ts` exports `requireUser(event)` — extracts the `Authorization: Bearer <token>` header, validates it with `jose`'s `createRemoteJWKSet`/`jwtVerify` against the tenant's JWKS endpoint (`https://${domain}/.well-known/jwks.json`), checking issuer (`https://${domain}/`) and audience (`runtimeConfig.auth0.audience`), and returns the validated claims (`sub` at minimum) or throws a 401. This is intentionally independent of the module's cookie-session mechanism, per the PRD's requirement that `/api` routes be secured by bearer tokens, not cookies.
3. `GET /api/auth/token` — session-cookie-gated (via `useAuth0(event).getSession()`/`getAccessToken()`), returns the current user's access token; the bridge that lets a cookie-authenticated browser call bearer-secured `/api` routes.
4. `GET /api/me` — bearer-secured via `requireUser`, returns the validated `sub`; proves the independent validation path works end to end.
5. `app/middleware/auth.ts` — named client-side route middleware redirecting to `/auth/login?returnTo=<path>` when `useUser()` is empty; used only for display-layer route protection, never for securing data.
6. `app/pages/profile.vue` — protected by the `auth` middleware, displays `useUser()` data, and proves the full bearer-token round trip by calling `/api/auth/token` then `/api/me` (via `useRequestFetch()` so cookies are forwarded during SSR) and rendering the verified `sub`.
7. `app/layouts/default.vue` header now shows "Log in" when signed out, or a profile link + "Log out" when signed in, driven by `useUser()`.
8. `npx nuxi typecheck` and `npx eslint . --fix` both run clean; `npx nuxi dev` smoke-tested via `curl`: `/` returns 200, `/profile` redirects unauthenticated requests to `/auth/login?returnTo=/profile` (302), `/api/me` and `/api/auth/token` both return 401 with no session/token.

**Decisions made during this phase:**
- Deliberately built only `requireUser` this phase, not the plan's full `requireSession`/`requireUser` split — `requireSession` (accepting anonymous-session subs too) has no caller until Phase 5 introduces Anonymous Sessions, so adding it now would be speculative.
- `requireUser`'s JWKS set is cached in a module-scoped variable (lazily created on first call) rather than re-fetched per request, matching `jose`'s recommended `createRemoteJWKSet` usage pattern.
- `profile.vue` uses `useRequestFetch()` instead of the global `$fetch` for its server-side calls to `/api/auth/token` and `/api/me` — plain `$fetch` does not forward the incoming request's cookies during SSR, which would make `getSession()` see no session and 401 even for a logged-in user.
- Login/logout links live directly in `default.vue` (no dedicated auth-status component yet) since there's only one consumer; worth extracting once Phase 5/6 add a reading-status indicator to the same header area.

**Out of scope for this phase:** no Anonymous Sessions (guest login) yet — `requireSession`, `useAnonymousSession.ts`, and the linking-cookie flow begin in Phase 5. No real Auth0 tenant/application credentials are configured (`.env` still holds dummy placeholders), so the login/callback/logout flow and the bearer-token round trip are implemented to spec but not yet exercised against a live Auth0 tenant — the user must create a "Regular Web Application" in their Auth0 Dashboard, set real `NUXT_AUTH0_*` values, and add `http://localhost:3000/auth/callback` to Allowed Callback URLs before end-to-end login can be verified.

### Phase 4 — Public Catalog (2026-12-16)
**Goal:** Expose categories and articles as fully public, unauthenticated data (metadata and teaser only, never the gated article body), and build the browsing pages that consume it.

**Requirements implemented:**
1. `GET /api/categories` — public, no token parsing at all, returns every category ordered by `sort_order`.
2. `GET /api/articles` — public, optional `?category=<slug>` query param (validated with `zod`). Resolves the category slug to an id first and filters by `category_id`, rather than filtering on an embedded `categories` relation, since PostgREST only restricts parent rows on an embedded filter when the `!inner` modifier is used. Selects `id, slug, title, teaser, published_at, category:categories(slug, name)` — never `body` — ordered newest-first.
3. `GET /api/articles/[slug]` — public, same metadata+teaser projection as the list endpoint, 404s via `createError` when the slug doesn't resolve. The gated `body` field is only ever returned by `POST /api/articles/[slug]/read`, which doesn't exist until Phase 6.
4. `shared/types/catalog.ts` — `Category` and `ArticleSummary` types in Nuxt 4's isomorphic `shared/` directory, auto-imported in both `server/` and `app/` so the API layer and the UI share one shape without manual re-importing.
5. `app/components/CategoryNav.vue`, `ArticleCard.vue`, `ArticleList.vue` — nav links with active-state highlighting, a teaser card linking to the detail page, and a responsive grid wrapper with an empty-state message.
6. `app/pages/index.vue` (rewritten to fetch and list all articles alongside `CategoryNav`), `app/pages/category/[slug].vue` (same layout filtered by category), `app/pages/articles/[slug].vue` (title, category, published date, teaser — no body/CTA yet, that arrives with Phase 6's metering).
7. Removed the Phase 1 `routeRules: { '/': { prerender: true } }` — the homepage now does a live server fetch per request, so static prerendering no longer applies.
8. `npx nuxi typecheck` and `npx eslint . --fix` both run clean. `npx nuxi dev` smoke-tested via `curl`: with the still-placeholder Supabase credentials, `/api/categories` and `/api/articles` correctly 500 (Supabase connection fails, surfaced as a clean `createError`), while `/`, `/category/technology`, and the page shell still render 200 because `useFetch` doesn't throw on a failed request — confirming the UI degrades gracefully rather than crashing. `/articles/some-nonexistent-slug` correctly 404s.

**Decisions made during this phase:**
- Category filtering resolves the slug to an id with a separate lookup rather than relying on PostgREST's embedded-resource filter syntax, which only restricts the parent table when combined with the `!inner` modifier — using it without that modifier would silently return unfiltered articles with a null/mismatched `category` field instead of filtering them out.
- Article list and detail endpoints share the exact same column projection (including the `category:categories(slug, name)` embed) so `ArticleCard`/`ArticleSummary` works unmodified on both the homepage grid and the category page.
- The article-detail page intentionally renders only metadata + teaser with no body placeholder or disabled "Read full article" button — adding that UI now would be speculative scaffolding for a feature (Phase 6 metering) that doesn't exist yet.

**Out of scope for this phase:** no article body is ever returned or rendered — the detail page shows teaser only, since the metered-read gate (Phase 6) is what unlocks `body`. No bookmarks/comments on the detail page yet (Phases 7/8). Because the Supabase project is still unprovisioned (dummy placeholder credentials, per Phase 2's known gap), none of these endpoints have been exercised against real data — only against the expected-failure path when the database is unreachable; the user must run `schema.sql`/`seed.sql` against a real Supabase project and populate `.env` with real `NUXT_SUPABASE_*` values before the catalog can be verified end-to-end.

### Phase 5 — Anonymous Sessions (2026-12-16)
**Goal:** Add Auth0 Anonymous Sessions (beta) support so guest visitors can eventually carry a real Auth0-issued bearer token, built to spec against the best available documentation and a sibling demo's confirmed real-world findings — with the understanding that live verification is blocked on a tenant-level entitlement outside this app's control.

**Requirements implemented:**
1. `server/utils/auth.ts` refactored: extracted a shared `verifyBearerToken` doing the JWKS/issuer/audience validation that was previously `requireUser`'s whole body. `requireSession(event)` calls it and returns `{ ...claims, isAnonymous }`, where `isAnonymous` is `sub.startsWith('anon@')` — Anonymous Sessions access tokens are ordinary tenant-issued JWTs (`sub: anon@<uuid>`), so one verification path covers both real users and guests. `requireUser(event)` is rebuilt on top of `requireSession`, throwing 401 if `isAnonymous` is true.
2. `nuxt.config.ts` adds `runtimeConfig.public.anonymousSessions` (`domain`, `clientId`, `audience`) — public because the minting call is made directly from the browser and must never be proxied through our server (see Decisions). `.env.example`/`.env` document the three new `NUXT_PUBLIC_ANONYMOUS_SESSIONS_*` vars.
3. `app/composables/useAnonymousSession.ts` — `ensureSession()`/`getAccessToken()` mint (and in-memory cache, with a 10s expiry buffer) a guest access token by `POST`-ing directly to `https://${domain}/anonymous/token` with `{ client_id, audience, scope: 'anon' }` and `credentials: 'include'`. Throws immediately if called with `import.meta.server` true — this must only ever run as a genuine browser-originated request.
4. `README-auth0-setup.md` — documents the full tenant setup needed: the custom API resource server, the standard confidential login application, a **separate public** application dedicated to anonymous minting (required because `/anonymous/token` is called with no client secret, which a confidential client's `token_endpoint_auth_method` rejects), the client-grant with `subject_type: anonymous_user`, and — most importantly — the tenant-level entitlement that only Auth0 Support can enable, with the exact `403 not_entitled` failure mode to expect and why no Management API scope can self-remediate it.
5. `npx nuxi typecheck` and `npx eslint . --fix` both run clean. `npx nuxi dev` smoke-tested via `curl`: `/` still 200, `/api/me` still 401 with no token and 401 with a garbage token — confirming the `requireUser`/`requireSession` refactor didn't regress Phase 3's bearer-token path.

**Decisions made during this phase:**
- Anonymous-session minting uses a dedicated public Auth0 application, never the confidential Regular Web Application from Phase 3 — confirmed necessary (not just theoretically safer) by a sibling demo on the identical stack, which hit `/anonymous/token` refusing its confidential client's secret-less browser request and had to split into separate applications to resolve it.
- `useAnonymousSession.ts` calls the Auth0 domain directly rather than being proxied through a `/api` route of our own, even though this means the client ID/domain/audience are necessarily public — proxying would set the `auth0_anon` linking cookie (which Auth0 uses to carry the guest identity into a later `/authorize` redirect) on our app's domain instead of Auth0's, breaking the cookie-based guest-to-user linking mechanism entirely.
- `requireSession`/`requireUser` share one JWKS-verification code path rather than duplicating it, since an anonymous access token and a real user's access token are both ordinary JWTs from the same tenant and same audience — the only difference is what the `sub` claim looks like.
- No call sites wired yet (no endpoint calls `requireSession`, no page calls `ensureSession()`) — per the plan, those begin in Phase 6 once there's an actual metered action to gate.

**Out of scope for this phase:** the tenant entitlement for Anonymous Sessions has not been requested/granted (no access to Auth0 Support from this environment), so `/anonymous/token` has not been — and cannot yet be — called against a live tenant; `useAnonymousSession.ts` and `requireSession`'s anonymous-sub path are implemented to spec per the official Auth0 docs and a sibling demo's confirmed resolution, but are unverified end-to-end. No post-login reassignment Action (Phase 10) and no UI call sites consuming any of this yet (Phase 6).

### Phase 6 — Metered Reading (2026-12-16)
**Goal:** Wire up the core metering feature end to end — the one action in the app that actually counts against a limit — and verify it against a live Auth0 tenant and Supabase project (both now provisioned).

**Requirements implemented:**
1. `server/utils/metering.ts` — `getReadingStatus(session)` (pure read: subscription lookup + `article_reads` count, returns `{ limit, count, remaining, subscribed }`) and `checkAndRecordRead(session, articleId)` (calls the `check_and_record_read` RPC with the caller's tier limit, returns `{ allowed, alreadyUnlocked, tier }`). Subscribed/anonymous/logged-in tiers resolve to `UNLIMITED_LIMIT` (1,000,000) / 2 / 5 respectively.
2. `POST /api/articles/[slug]/read` — `requireSession`-gated. Loads the article (including `body`), calls `checkAndRecordRead`, returns the full `ArticleDetail` (with `body`) on success or throws `403` with `{ code: 'READ_LIMIT_REACHED', tier }` on denial.
3. `GET /api/me/reading-status` — `requireSession`-gated, thin wrapper around `getReadingStatus`.
4. `app/composables/useAuthToken.ts` — bridges the two token sources behind one `getAccessToken()` call: a logged-in user's token comes from `/api/auth/token` (cookie session), a guest's from `useAnonymousSession` (direct browser-to-Auth0-domain mint). Callers never branch on which applies.
5. `app/pages/articles/[slug].vue` — client-only "Read full article" `UButton` that calls the read endpoint on click; on success renders the body, on `READ_LIMIT_REACHED` renders an inline `UAlert` banner in place of the body (login CTA for the `anonymous` tier, a disabled "Subscribe (coming soon)" CTA for the `user` tier — Phase 9 hasn't wired subscribe yet). A best-effort `onMounted` call to `/api/me/reading-status` (a pure status check, never records a read) shows a "N free reads left" hint next to the button. Also wrapped the article body/teaser area in a `UCard` so it reads clearly against the Phase-11-ish background image added earlier.
6. `shared/types/catalog.ts` gained `ArticleDetail` (`ArticleSummary & { body: string }`); new `shared/types/metering.ts` holds `ReadTier`, `ReadingStatus`, `ReadLimitReachedData`.
7. `npx nuxi typecheck` and `npx eslint . --fix` both clean. Full live verification against the real tenant/database (both now provisioned): minted a real anonymous-session access token directly from the Auth0 domain, confirmed `GET /api/me/reading-status` and `POST /api/articles/[slug]/read` both `401` with no token, then drove the whole flow — 2 free anonymous reads succeed, a 3rd is `403`'d with the correct `READ_LIMIT_REACHED`/`anonymous` body, and re-reading an already-unlocked article still returns `200` without consuming another slot. Confirmed via `curl` that the article-detail page's SSR output never includes the gated body — only the teaser and the "Read full article" CTA — regardless of login state.

**Decisions made during this phase:**
- **Found and fixed a real bug in `check_and_record_read`** (written in Phase 2, unverified until now since no live database existed yet): both early-exit branches (`already_unlocked`, limit-reached) called `return query select ...` without a following `return;`. In plpgsql, `return query` appends to the result set but does **not** exit the function — execution fell through to the unconditional `insert` at the bottom every time, which either threw a duplicate-key error on re-reads of an already-unlocked article, or silently recorded a read even when the limit had just been correctly reported as exceeded. Fixed by adding an explicit `return;` after each early `return query`. Re-applied directly to the live Supabase project via the SQL editor (no psql/DDL access available from this environment — only the REST/service-role key, which can call existing RPCs but not alter them) and re-verified live before closing out the phase.
- The reading-status hint fetches on `onMounted`, not inside the read flow, since it's a pure read with no side effects — unlike the metered read action itself, there's no reason to delay it to a click.
- The "Subscribe (coming soon)" CTA in the user-tier blocked banner is intentionally inert — `POST /api/subscribe` doesn't exist until Phase 9; wiring a real call now would be speculative.

**Out of scope for this phase:** no bookmarks/comments (Phases 7/8), no real subscribe action (Phase 9, so the `user`-tier blocked banner's CTA is a disabled placeholder), no owner-sub reassignment on login (Phase 10) — a guest's two reads are not yet carried over when they log in, so logging in currently starts a fresh 5-read allowance rather than 3 remaining. No reading-status indicator in the header yet (Phase 11 polish).

### Phase 7 — Bookmarks (2026-12-16)
**Goal:** Let logged-in users save and browse articles for later, gated to real accounts only — no anonymous-session fallback.

**Requirements implemented:**
1. `GET /api/bookmarks` — `requireUser`-gated, returns the caller's bookmarked articles (newest-first) by selecting `bookmarks` with an embedded `article:articles(...)` relation, flattened to `BookmarkedArticle[]` (`ArticleSummary & { bookmarked_at }`).
2. `POST /api/bookmarks` — `requireUser`-gated, `zod`-validated `{ articleId: uuid }` body, upserts on `(user_sub, article_id)` with `ignoreDuplicates: true` so re-bookmarking an already-bookmarked article is a no-op rather than an error.
3. `DELETE /api/bookmarks/[articleId]` — `requireUser`-gated, deletes by `(user_sub, article_id)`; deleting a bookmark that doesn't exist is also a no-op (idempotent `DELETE`), returns `204`.
4. `app/stores/bookmarks.ts` — a Pinia setup store (`app/stores/`, since `@pinia/nuxt` resolves `storesDirs` relative to Nuxt 4's `srcDir`) holding the single source of truth for the caller's bookmark set: `bookmarks`, `loaded`, `fetchBookmarks`/`addBookmark`/`removeBookmark`/`isBookmarked`. Shared by every `BookmarkButton` instance and the `/bookmarks` list page so toggling a bookmark anywhere updates its state everywhere.
5. `app/components/BookmarkButton.vue` — a ghost icon button (`i-lucide-bookmark`/`i-lucide-bookmark-check`) that redirects to `/auth/login?returnTo=<current path>` on click if logged out (no anonymous fallback), otherwise toggles via the store.
6. `app/pages/bookmarks.vue` — `middleware: 'auth'`-protected page listing bookmarked articles in a custom card layout (title/teaser/category/date + `BookmarkButton`), with loading and empty states. Fetches on `onMounted`, not during SSR setup, for the same cookie-forwarding reason documented in Phase 3 — the store's plain `$fetch` doesn't carry the session cookie during SSR.
7. `app/layouts/default.vue` — added a "Bookmarks" nav link next to "Profile" for logged-in users.
8. `shared/types/catalog.ts` gained `BookmarkedArticle extends ArticleSummary`.
9. `npx nuxi typecheck` and `npx eslint . --fix` both clean. Live-verified via `curl` against the real tenant/database: `GET`/`POST`/`DELETE` on the bookmarks endpoints all `401` with no token, and `GET /api/bookmarks` also `401`s with a real minted anonymous-session token — confirming bookmarks are correctly gated to `requireUser` (real accounts only), not `requireSession` (which would also accept guests).

**Decisions made during this phase:**
- Deliberately did **not** embed `BookmarkButton` inside `ArticleCard.vue`. `UPageCard`'s `:to` prop renders a "stretched link" overlay `<a>` as a sibling painted on top of the card's slotted content within the same stacking context — any interactive element placed inside would be visually present but unclickable without an explicit `relative z-10` promotion (a trap identified while building `ArticleCard.vue` in Phase 4). Rather than retrofit that fix, `BookmarkButton` only appears on the article-detail page (no competing overlay there) and in a purpose-built, non-card-link list layout on `/bookmarks.vue`.
- `POST`/`DELETE` are both idempotent (upsert-ignore-duplicates / delete-no-match-is-fine) rather than erroring on a duplicate bookmark or a missing one — simpler client code, no need to pre-check state before mutating.
- Bookmark fetches live in a shared Pinia store rather than being re-fetched per-component, since the same bookmark state needs to stay in sync between every `BookmarkButton` on screen and the `/bookmarks` list.

**Out of scope for this phase:** no comments yet (Phase 8). The full authenticated add/list/remove flow is implemented and unit-verified on its reject paths (401 for no-token and for an anonymous-session token) but not yet exercised end-to-end with a genuine logged-in user's access token, since that requires an interactive browser-based Auth0 login this environment cannot perform headlessly (unlike the anonymous-session path, which mints via a direct, non-interactive POST). No owner-sub reassignment applies here — bookmarks never exist under an anonymous sub in the first place, since `requireUser` has always rejected anonymous callers.

### Phase 8 — Comments (2026-12-16)
**Goal:** Let any visitor read an article's comments, but require a real account to post or delete one, per the PRD's public-viewing/gated-writing split.

**Requirements implemented:**
1. `GET /api/articles/[slug]/comments` — fully public, no token parsed at all. Resolves the slug to an article id, 404s if the article doesn't exist, otherwise returns every comment for that article oldest-first.
2. `POST /api/articles/[slug]/comments` — `requireUser`-gated, `zod`-validated `{ authorName: string (1-80 chars), body: string (1-2000 chars) }`. `user_sub` always comes from the validated bearer token, never from client input; `author_name` is a client-supplied display label (access tokens typically don't carry `name`/`email`).
3. `DELETE /api/comments/[id]` — `requireUser`-gated, scoped to the caller's own `user_sub` directly in the delete filter (`.eq('id', id).eq('user_sub', user.sub)`). Deleting a comment that exists but belongs to someone else returns the same `404` as a comment that doesn't exist at all — never `403` — so a caller can't use the status code to probe for other people's comment IDs.
4. `shared/types/comments.ts` — `ArticleComment` (named to avoid colliding with the DOM's global `Comment` interface, which `Comment[]`/`satisfies Comment` silently typechecked against before the rename was caught).
5. `app/components/CommentForm.vue` — textarea + display-name input (pre-filled from `useUser()?.name` when logged in); redirects to `/auth/login?returnTo=<current path>` on submit if logged out, with no anonymous fallback, mirroring `BookmarkButton`'s pattern.
6. `app/components/CommentList.vue` — fetches the public comment list via `useFetch` (safe during SSR, no token needed), renders `CommentForm` above the list, and shows a delete button only on the caller's own comments. Since the public list response doesn't carry "is this mine," the caller's verified sub is fetched separately and client-only via the existing `/api/me` endpoint, matching the already-established "never trust client state for identity, round-trip through a `requireUser`-gated endpoint" pattern from `profile.vue`.
7. `app/pages/articles/[slug].vue` — added a second `UCard` below the article card housing the "Comments" heading and `CommentList`.
8. `npx nuxi typecheck` and `npx eslint . --fix` both clean. Live-verified against the real tenant/database: `GET` comments on a real slug is `200` with an empty array, on a nonexistent slug is `404`; `POST`/`DELETE` both `401` with no token; `POST` also `401`s with a real minted anonymous-session token, confirming comments require a real account exactly like bookmarks. Confirmed via `curl` that the article-detail page's SSR output renders the new Comments section (including the public, no-token comment fetch) without errors.

**Decisions made during this phase:**
- Comments are scoped and deleted by `user_sub`, never by an admin/moderator role — there isn't one in this app, consistent with the PRD's account model.
- No comment-editing — only post and delete, since the PRD doesn't call for edits and it would be a second mutation path for a demo feature whose point is the reading-metering funnel, not a full comment system.
- `CommentList.vue` keeps its own local fetch/refresh (`useFetch` + a plain ref for `mySub`) rather than a Pinia store like bookmarks — comment state is scoped to a single article page with one consumer, unlike bookmark state which is shared across every `BookmarkButton` instance plus the `/bookmarks` list.

**Out of scope for this phase:** the authenticated post/delete flow is implemented and unit-verified on its reject paths only (401 for no-token and anonymous-session token) — not yet exercised end-to-end with a genuine logged-in user's token, the same interactive-login limitation noted in Phase 7. No owner-sub reassignment applies here either, since comments (like bookmarks) never exist under an anonymous sub — `requireUser` has always rejected anonymous callers.

### Phase 9 — Mocked subscribe (2026-12-16)
**Goal:** Let a real account remove its reading cap via a mocked (no real payment) subscribe action, and wire the Phase 6 blocked-state banner's placeholder CTA into an actual call.

**Requirements implemented:**
1. `server/api/subscribe.post.ts` — `requireUser`-gated. Upserts `user_subscriptions` on `sub` (`is_subscribed: true`, refreshed `subscribed_at`/`updated_at`), returns `201 { subscribed: true }`.
2. `app/pages/articles/[slug].vue` — the user-tier blocked banner's "Subscribe (coming soon)" placeholder from Phase 6 is now a live `UButton` wired to a new `subscribe()` function: calls `/api/subscribe`, then immediately re-invokes `readFullArticle()` so the article unlocks in the same interaction rather than requiring a second click. A `subscribeError` ref renders an inline failure message in the banner's description on catch, matching the error-handling pattern already used by `readFullArticle` and `CommentForm`.
3. `app/pages/profile.vue` — now also fetches `/api/me/reading-status` alongside `/api/me` (in the same `useAsyncData`/`useRequestFetch` SSR call) and renders a "Subscription" row with a `UBadge` ("Active" in `success` color if `subscribed`, "Not subscribed" in `neutral` otherwise).
4. `npx nuxi typecheck` and `npx eslint . --fix` both clean. Live-verified against the real tenant/database: `POST /api/subscribe` `401`s with no token and `401`s with a real minted anonymous-session token, confirming subscribe is correctly gated to `requireUser` (real accounts only) exactly like bookmarks/comments. Confirmed `GET /profile` still SSR-redirects to login with no session (middleware unaffected by the new fetch), and the article-detail page still SSRs cleanly with the new button present.

**Decisions made during this phase:**
- The upsert is deliberately idempotent — subscribing again while already subscribed is a harmless no-op that just refreshes timestamps, consistent with the idempotent-upsert pattern already used for `bookmarks.post.ts`.
- Subscribed status lives in Supabase's `user_subscriptions` table, not Auth0 user metadata, per the plan's original decision (avoids needing Management API grant setup for a mocked, no-real-payment action).
- Unlike the Phase 7/8 `BookmarkButton`/`CommentList.deleteComment` gap (deliberately deferred to Phase 11 per explicit instruction), `subscribe()` was given full try/catch/finally error handling from the start — it's new code, and most of the codebase's existing mutating actions already surface errors this way.

**Out of scope for this phase:** the authenticated subscribe-then-unlock flow is implemented and unit-verified on its reject paths only (401 for no-token and anonymous-session token) — not yet exercised end-to-end with a genuine logged-in user's token, the same interactive-login limitation noted in Phases 7 and 8. No owner-sub reassignment (Phase 10). The known `BookmarkButton`/`CommentList` silent-failure gap from Phases 7/8 remains deferred to Phase 11, as noted in the plan.

### Addendum — Anonymous-blocked banner CTA (2026-12-16)
**Goal:** Fix-requested follow-up (not a planned phase): the anonymous-tier blocked banner only offered a "Log in" button, with no path to sign up or subscribe directly from that state.

**Changes:**
1. `server/routes/auth/signup.get.ts` — new, hand-rolled (not part of the `@auth0/auth0-nuxt` route set, same reasoning as the sibling demo's `/auth/signup`): calls `startInteractiveLogin` with `authorizationParams: { screen_hint: 'signup' }`, sanitizing `returnTo` itself (must start with `/`, not `//`) since `toSafeRedirect` isn't exported by the package.
2. `app/pages/articles/[slug].vue` — the anonymous-tier `UAlert`'s description is now a `#description` slot with three inline `ULink`s ("Sign up" → `/auth/signup`, "subscribe" → `/auth/login` with a `returnTo` carrying `?autoSubscribe=1`, "login" → `/auth/login`), replacing the old single "Log in" button. Links are rendered `underline` since `ULink`'s inactive variant is `text-muted`, visually indistinguishable from the surrounding `UAlert` info-colored text without it.
3. Since `/api/subscribe` is `requireUser`-gated, clicking "subscribe" while anonymous can't call it directly — it routes through login first, then `onMounted` checks for `?autoSubscribe=1` with a now-logged-in `user`, strips the query param, and calls the existing `subscribe()` function (which itself re-invokes `readFullArticle()` on success) — finishing what the reader asked for in one flow rather than a second click after returning from login.
4. `npx nuxi typecheck` and `npx eslint . --fix` both clean. Live-verified with a headless Playwright browser (chromium installed ad hoc for this check, not added as a project dependency): a fresh anonymous session reading 3 distinct articles correctly renders the blocked banner on the 3rd with all three links present and pointing at the right hrefs (confirmed via DOM inspection and a screenshot). `curl` confirms `/auth/signup` redirects to Auth0's `/authorize` with `screen_hint=signup`, and `/auth/login` with the encoded `autoSubscribe` `returnTo` resolves without error.

**Out of scope:** the full "subscribe" link → login → auto-subscribe → unlock round trip is implemented per the same logic already proven in Phase 9's `subscribe()`, but not exercised end-to-end with a genuine interactive Auth0 login in this environment — same limitation as every other authenticated flow in this project.

### Phase 10 — Reassignment on login (2026-12-16)
**Goal:** Close the guest-to-user loop: when a guest who's been reading anonymously later logs in, their `article_reads` history should carry over to their real account and count toward the new 5-read allowance, rather than resetting to zero per the PRD's "activity preservation" requirement.

**Requirements implemented:**
1. `server/utils/auth.ts` — added `CONVERTED_FROM_ANON_ID_CLAIM` (`https://the-signal0.example.com/converted_from_anon_id`), the custom access-token claim a post-login Action sets with the user's prior anonymous `sub`. No change to `requireUser`/`requireSession` themselves — they already return the full validated JWT payload, so arbitrary custom claims pass through for free.
2. `server/utils/reassignOwner.ts` (`reassignAnonymousOwner`) — merges a guest's `article_reads` into the real account's: for any article the real `sub` already has a row for, the anonymous duplicate is deleted (the real account already has what it needs, nothing lost); every other anonymous row is re-pointed to the real `sub` via `owner_sub` update. Bookmarks and comments are untouched since both already require `requireUser` and can never exist under an anonymous `sub`.
3. `server/api/auth/reassign.post.ts` — `requireUser`-gated. Reads `CONVERTED_FROM_ANON_ID_CLAIM` off the caller's own validated bearer token (never a client-supplied value), no-ops with `{ reassigned: false }` if absent, otherwise calls `reassignAnonymousOwner` and returns `{ reassigned: true }`.
4. `app/plugins/reassign-owner.client.ts` — client-only, watches `useUser()` (immediate, so it fires whether the user is already hydrated or becomes set after mount) and fires at most once per app load (`useState` guard), resolving a real access token via `/api/auth/token` and posting to `/api/auth/reassign`. Best-effort — a failed reassignment doesn't block anything else in the app.
5. `README-auth0-setup.md` section 5 replaced its Phase-10 placeholder with the concrete claim name and a sample Login Flow Action script (`api.accessToken.setCustomClaim(...)` off `event.anonymous_session.user_id`/`.metadata`), documented as a manual Dashboard step — Actions deployment isn't something this codebase can script via the Management API.
6. `npx nuxi typecheck` and `npx eslint . --fix` both clean. Live-verified against the real tenant: `POST /api/auth/reassign` correctly `401`s with no token and with a garbage/invalid token, confirming it's `requireUser`-gated like every other write endpoint in this app.

**Decisions made during this phase:**
- No new Postgres RPC — unlike `check_and_record_read`, reassignment runs once per login rather than under read/write contention, so two plain `supabase-js` calls (one `delete`, one `update`, both scoped by pre-fetched id lists) are sufficient without needing transactional atomicity from a dedicated function.
- The plugin resolves its own access token directly via `/api/auth/token` rather than going through `useAuthToken()` — that composable's anonymous-token branch is irrelevant here, since the plugin only ever fires once `useUser()` is truthy.
- Matches the sibling demo's established pattern for this exact problem (`reassignOwner.ts` / `/api/auth/reassign` / a client plugin reading a custom claim) rather than inventing a new design.

**Out of scope for this phase:** deploying the post-login Action itself (Dashboard-only manual step, documented not deployed — same treatment as the Anonymous Sessions entitlement blocker from Phase 5). The full reassignment flow is therefore verified only on its reject path (no/invalid token); the actual claim-read-and-merge path can't be exercised end-to-end without a real interactive login that has already passed through a deployed Action, the same limitation as every other authenticated flow in this project. The Phase 8-identified `BookmarkButton`/`CommentList` silent-failure gap remains deferred to Phase 11.

### Phase 11 — Polish (2026-12-16)
**Goal:** Close the Phase 8-identified error-surfacing gap, consolidate the app's scattered empty/loading/error states into one shared component, and give the header a persistent category nav, a live reading-status indicator, and a proper account dropdown.

**Requirements implemented:**
1. `app/components/AppStateMessage.vue` — new shared component, `variant: 'empty' | 'loading' | 'error'` + `message`, rendering the same Tailwind classes every call site already used inline (`text-sm text-error` for errors, `py-12 text-center text-muted` otherwise) — zero visual change, just one definition instead of six duplicated blocks.
2. Wired into `ArticleList.vue` (empty state), `bookmarks.vue` (loading + empty states), `CommentList.vue` (delete-error + empty states), `CommentForm.vue` (post-error state), and `articles/[slug].vue` (read-error state).
3. Closed the Phase 8 gap: `BookmarkButton.vue`'s `toggle()` and `CommentList.vue`'s `deleteComment()` now both set an `error` ref on catch and render it via `AppStateMessage` (`variant="error"`), matching the try/catch/finally shape already used by `readFullArticle` and `CommentForm.submit`. `BookmarkButton.vue`'s root template element changed from a bare `UButton` to a wrapping `flex flex-col items-end gap-1` div to make room for the message — confirmed safe at both call sites (`articles/[slug].vue`, `bookmarks.vue`), which place it inside `flex items-start justify-between` containers that tolerate the new flex-col child.
4. `app/composables/useReadingStatus.ts` — new, `useState`-backed (not a module-scope `ref`, unlike `useAnonymousSession.ts`'s `cachedToken`, specifically because this composable is called from multiple components' `onMounted` without a hard SSR guard) shared cache for `GET /api/me/reading-status`, with `ensure()` (fetch once, skip if already loaded or in flight) and `refresh()` (force refetch, called after a successful read or subscribe). `articles/[slug].vue` refactored to consume it instead of its own local fetch, so the header's new badge and the article page's "N free reads left" label never drift out of sync.
5. `app/layouts/default.vue` rewritten: `CategoryNav` moved out of the homepage/category-page bodies and into the header itself (desktop: `UHeader`'s default/center slot, `hidden lg:flex`; mobile: the `#body` slot inside the hamburger menu) so it's persistent across every page. A `UBadge` driven by `useReadingStatus()` shows `"N free read(s) left"` or `"Unlimited reads"` once subscribed, in `#right` on desktop (`hidden sm:inline-flex`) and duplicated in `#body` for mobile. The three separate Bookmarks/Profile/Log out `UButton`s are now one `UDropdownMenu` account menu (two groups: Bookmarks+Profile, then Log out, with a separator between). "About" is hidden on the desktop header row past a point and surfaced instead inside the mobile `#body` menu to avoid overcrowding narrow viewports.
6. `app/pages/index.vue` and `app/pages/category/[slug].vue` had their inline `<CategoryNav class="mb-6" />` removed, since it's now rendered once in the header rather than once per page.
7. `npx nuxi typecheck` and `npx eslint . --fix` both clean. Live-verified against the running dev server: homepage, a category page, and an article page all return `200` and render the expected header nav links, category buttons, and (on the article page) the comments section's `AppStateMessage` empty state — confirmed via `curl` grepping the rendered HTML for the expected text on each route.

**Decisions made during this phase:**
- `useReadingStatus` uses `useState` rather than copying `useAnonymousSession`'s module-scope `ref` pattern, since it's invoked from several components concurrently (header + article page) without the same `import.meta.server` hard guard — `useState`'s per-request SSR isolation avoids a cross-request leak risk that a plain module-scope ref would carry here.
- The category nav became a single persistent header element rather than staying duplicated per-page, since duplicating it was pure incidental repetition with no behavioral reason to keep it page-local.
- `AppStateMessage` intentionally keeps the exact existing Tailwind classes from every call site it replaces — this phase is about consolidating duplication and closing the error-surfacing gap, not restyling.

**Out of scope for this phase:** no additional `README-auth0-setup.md` content beyond what Phase 10 already finalized in section 5 — a reread found nothing else requiring an update. No new authenticated end-to-end verification beyond what's already been curl/Playwright-verified in prior phases; this phase's live checks covered only the new UI structure (header, shared empty/error states), not new auth flows, since none were added.

### Addendum — Token Inspector on the profile page (2026-12-17)
**Goal:** Let a demo walkthrough show the actual ID and access tokens issued at any point in a user's journey, so the identity mechanics behind the app aren't just implied but visible. Folded into the existing `/profile` page rather than a new route, per explicit instruction — `/profile` is already `middleware: 'auth'`-gated and already round-trips a bearer token (`/api/auth/token` → `/api/me`), so this is additive to one existing page and one existing endpoint. Modeled directly on the sibling `web-store` demo's `debug.vue` "Token Inspector" page, which solves the identical problem.

**Requirements implemented:**
1. `nuxt-shiki` added as a dependency and module (`nuxt.config.ts`), configured identically to `web-store`'s (`bundledThemes: ['github-light', 'github-dark']`, `highlightOptions.themes` mapped to the same pair) — provides the global `<Shiki>` component used for syntax-highlighted token display.
2. `server/api/auth/token.get.ts` now also returns `idToken: session.idToken` alongside the existing `accessToken` — `auth0.getSession()` already carries the ID token (confirmed via `@auth0/auth0-server-js`'s `SessionData` type), so no new SDK call was needed.
3. `app/pages/profile.vue` — the existing `profile-api-check` `useAsyncData` call now also captures `idToken`/`accessToken` into its returned object, and the page destructures `refresh`/`pending` from the same call for a live "Refresh" action. A local `decodeJwtPayload()` (base64url payload → `JSON.parse`, one consumer so kept page-local rather than a shared util) backs two new `computed`s, `idTokenDecoded`/`accessTokenDecoded`. A new `UPageCard title="Token Inspector"` (guarded by `v-if="apiResult"`, since the existing error state above it already surfaces a failed fetch) renders a two-column grid: raw ID/Access Token cards on the left (the Access Token card's footer has the "Refresh" button, `:loading="pending"`), decoded JSON versions on the right.
4. `npx nuxi typecheck` and `npx eslint . --fix` both clean. Live-verified against the dev server: `curl /profile` unauthenticated still `302`s to `/auth/login?returnTo=/profile` (confirms the `auth` middleware and new response field didn't change gating), and the homepage/about/category routes still render `200` with the new `nuxt-shiki` module registered.

**Decisions made during this phase:**
- No new route — the token inspector lives inside `/profile` rather than becoming a standalone page, per explicit instruction, even though the reference app (`web-store`) uses a dedicated `/debug` route accessible to anonymous guests too. Consequence: unlike `web-store`, anonymous guests have no way to inspect their anonymous access token through this UI, since `/profile` is logged-in-only — acceptable, since the user asked for this specific placement.
- `decodeJwtPayload` was kept local to `profile.vue` rather than extracted to a shared composable/util, since it has exactly one consumer — consistent with this project's "no premature abstraction" convention.

**Out of scope for this phase:** full authenticated visual verification (seeing real token content rendered and successfully refreshed) requires an interactive login, the same limitation noted for every other authenticated flow in this project — verified here only on the page's gating behavior (unauthenticated redirect) and that the new module/build doesn't break any other route. No anonymous-guest token inspection, per the scoping decision above.

### Addendum — Token Inspector moved to a standalone `/inspector` route (2026-12-17)
**Goal:** Supersede the placement decision above. The token inspector should be demoable at any point in a user journey — including before login, as an anonymous guest — not just after signing in. This requires its own unauthenticated route and a reusable component, rather than living inside the auth-gated `/profile` page.

**Requirements implemented:**
1. `app/pages/profile.vue` reverted to its pre-addendum form — the `UPageCard title="Token Inspector"`, `decodeJwtPayload`, the two decoded `computed`s, and the `idToken`/`accessToken`/`refresh`/`pending` additions were all removed. The page is back to the plain bearer-token round-trip check it had before Phase 11.
2. New `app/components/TokenInspector.vue` — a standalone component that fetches and displays the current session's tokens. It branches on `useUser()`: logged-in users hit `/api/auth/token` (still returns `idToken` from the prior addendum) and get both raw/decoded ID and Access Token cards; anonymous guests call `useAnonymousSession().getAccessToken()` directly and only see an Access Token card (no ID Token card renders at all, since anonymous sessions never carry one — the `UCard v-if="idToken"` guard handles this rather than a separate copy explaining the absence). Token fetching runs client-only (`onMounted`), consistent with this project's established constraint that cookie-session and anonymous-session reads can't happen during SSR. Failures render via `AppStateMessage` (`variant="error"`), matching the project's established error-handling convention rather than introducing a toast.
3. New `app/pages/inspector.vue` — a thin, deliberately **unguarded** page (no `definePageMeta` middleware) at `/inspector` that renders `<TokenInspector />`.
4. `app/layouts/default.vue`'s account dropdown is now always rendered, for both guests and logged-in users — the previous `v-else` plain "Log in" `UButton` was removed. `accountItems` branches on `user.value`: logged-in gets `[[Bookmarks, Profile, Token Inspector], [Log out]]`; guest gets `[[Log in, Token Inspector]]`. The trigger button label falls back to `'Guest'` when logged out (previously there was no trigger at all for guests).
5. `npx nuxi typecheck` and `npx eslint . --fix` both clean. Live-verified: `curl /inspector` returns `200` unauthenticated (no redirect), `curl /profile` still `302`s to `/auth/login?returnTo=/profile` (confirms the revert didn't change that page's gating), and the server-rendered homepage/inspector HTML shows the dropdown trigger's `'Guest'` fallback label in the logged-out markup.

**Decisions made during this phase:**
- This entry supersedes the prior "Token Inspector on the profile page" addendum rather than editing it — PRD.md's established convention is purely additive/append-only, so that entry is left as a historical record of the superseded design.
- `decodeJwtPayload` now lives inside `TokenInspector.vue` rather than becoming a shared util — it still has exactly one consumer, just a different one, consistent with the "no premature abstraction" convention applied the first time.
- Anonymous guests only ever see an access token, never an ID token — this mirrors `useAuthToken.ts`'s existing bridging logic and the sibling `web-store` demo's `/debug` reference implementation, and is a real protocol constraint (Auth0 anonymous sessions don't issue ID tokens), not a scoping shortcut.

**Out of scope for this phase:** full visual verification of both the guest and logged-in token-fetch paths (seeing real decoded token content for each) requires interactive browser sessions in both states, the same limitation noted for every other authenticated/anonymous flow in this project — verified here only via typecheck, lint, and route-level `curl` checks (status codes and SSR'd trigger-label markup).

### Addendum — Renamed "The Signal0" back to "The Signal" (2026-12-17)
**Goal:** Revert the app's display name from "The Signal0" (adopted early in the build to "match the Auth0 theme," per the original Section 1.2 decision) back to "The Signal," per explicit instruction.

**Requirements implemented:**
1. The Project Name header and Product Vision (Section 1.2) above were updated in place to "The Signal" — these are current-state product description, not phase-history log entries, so they were edited directly rather than superseded via an addendum.
2. All user-facing strings renamed: page `<title>`s and `useSeoMeta` calls (`about.vue`, `profile.vue`, `bookmarks.vue`, `inspector.vue`, `articles/[slug].vue`, `category/[slug].vue`), the header logo text and footer copyright in `app/layouts/default.vue`, and the `about.vue` page body copy (4 prose mentions).
3. Non-UI identifiers referencing the old name were also renamed for consistency: the `README.md`/`README-auth0-setup.md` titles, the `supabase/schema.sql`/`seed.sql` header comments, the example API audience URLs in `.env.example` (`NUXT_AUTH0_AUDIENCE`/`NUXT_PUBLIC_ANONYMOUS_SESSIONS_AUDIENCE`), and the `CONVERTED_FROM_ANON_ID_CLAIM` custom-claim namespace URL in `server/utils/auth.ts` plus its three mirrored mentions in `README-auth0-setup.md`'s post-login Action script — all changed from `the-signal0.example.com` to `the-signal.example.com`.
4. `npx nuxi typecheck` and `npx eslint . --fix` both clean.

**Decisions made during this phase:**
- Phase-history log entries that happen to quote the old name as part of documenting what was actually implemented at the time (e.g. the Phase 1 and Phase 10 entries above) were left untouched, consistent with this document's append-only convention for the build log — this addendum supersedes them rather than rewriting history.
- The actual local `.env` was not touched (and didn't need to be — its real Auth0 API audience is already `https://the-signal/api`, never `the-signal0`); only the `.env.example` template's illustrative placeholder domain was renamed. The `CONVERTED_FROM_ANON_ID_CLAIM` custom-claim namespace is an arbitrary URI Auth0 recommends be self-owned, not a value required to match the API audience, so the two never needed to agree in the first place.
- If a post-login Action was already deployed in the Auth0 Dashboard per `README-auth0-setup.md`'s Phase 10 instructions using the old `the-signal0.example.com` claim URL, it must be manually updated to the new `the-signal.example.com` URL to keep matching `CONVERTED_FROM_ANON_ID_CLAIM` — same category of manual-dashboard-step caveat already called out for that Action's initial deployment.

**Out of scope for this phase:** `package.json`'s `name` field (`news-media`) was left as-is — it's the repository/npm package identifier, unrelated to the product's display name. `Requirements/prompts.md` (a verbatim, timestamped log of user prompts) was also left untouched, since it's a historical record of what was actually asked, not product documentation.
