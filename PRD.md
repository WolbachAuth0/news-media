# Product Requirements Document (PRD)
## Project Name: The Signal0 — Online Magazine Auth0 Demo Web Application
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
**The Signal0** is a Wired-style online magazine organized into five fixed sections: **Technology, Business, Culture, Science, and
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
