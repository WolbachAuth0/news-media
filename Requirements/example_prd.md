# Product Requirements Document (PRD)
## Project Name: A-A-Ron's Emporium — E-Commerce Auth0 Demo Web Application
## Version: 1.1.0 (living document, updated per implementation phase)

---

## 1. Executive Summary & Goals
This is the requirements document for an e-commerce web application intended to demonstrate the Auth0 platform. The intended audience
is Auth0 Solutions Engineers, Account Executives, and prospective customers. The application should demonstrate how a generic
e-commerce website can employ Auth0 and its various features for user authentication and authorization.

### 1.1 Problem Statement
Customers want to explore a catalog of products, add them to shopping carts and wishlists, and eventually complete purchases.

### 1.2 Product Vision
A-A-Ron's Emporium is a marketplace for amazing gadgets. A pleasant, easy-to-navigate web interface helps customers find the gadget they need and quickly process
a purchase, then track the shipping of their packages.

---

## 2. Target Audience & Personas
* **Primary:** Customers who wish to buy products from the website's catalog.
* **Core Need:** A web store to browse the product catalog, add items from the catalog to shopping carts and wishlists, complete purchase transactions, and track pending shipments of purchases.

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
- **Component Names:** Use multi-word PascalCase for components (e.g., `BaseButton.vue`).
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
- **Guest shopping is first-class:** browsing, cart, and full checkout require **zero login**, via Auth0 **Anonymous Sessions** (beta) — every request still carries a real Auth0-issued OAuth bearer token (anonymous or authenticated).
- **Login required for:** creating/updating a **wishlist**, and viewing **order history**.
- **Step-up MFA required for:** viewing **order history** specifically (demonstrates sensitive-action protection beyond basic login).
- **Activity preservation:** when a guest later logs in, cart items and prior guest orders (owned by their anonymous session's `sub`) are reassigned to their authenticated `sub`.
- Checkout/payment is fully mocked (no real processor). Shipment tracking is simulated status progression (`processing → shipped → delivered`), not a real carrier API.

---

## 5. Phase Requirements
*This section is appended to as each implementation phase begins. Each entry captures the concrete, testable requirements for that phase at the time it was implemented.*

### Phase 1 — Project Scaffold
**Goal:** Stand up a working Nuxt 4 project skeleton that boots cleanly and enforces the conventions in Section 3.

**Requirements:**
1. Initialize a Nuxt 4 project (TypeScript strict mode) in the repo root.
2. Install and register: Tailwind CSS, Nuxt UI (`@nuxt/ui`), Pinia (`@pinia/nuxt`), Zod, `@supabase/supabase-js`, `@auth0/auth0-nuxt`.
3. `nuxt.config.ts` registers all required modules and defines `runtimeConfig` entries for:
   - Auth0: `domain`, `clientId`, `clientSecret`, `sessionSecret`, `appBaseUrl`
   - Supabase: `url`, `serviceRoleKey`
4. `.env.example` documents every required environment variable with a placeholder value; no real secrets committed.
5. Base directory structure matches Section 3.4 plus the composables/stores/server subfolders needed by later phases (empty placeholders acceptable at this stage).
6. `app.vue` renders `<NuxtLayout><NuxtPage /></NuxtLayout>`; a minimal `layouts/default.vue` exists.
7. `npx nuxi typecheck` and `npx eslint . --fix` both run clean.
8. `npx nuxi dev` boots and serves a placeholder home page without errors.

**Out of scope for this phase:** Auth0 tenant/dashboard configuration, Supabase schema, any business logic pages.

### Phase 2 — Data Layer (Supabase Schema + Seed)
**Goal:** Define the Postgres schema for the entire app and a server-only Supabase client, so later phases have tables to read/write against.

**Requirements:**
1. `supabase/schema.sql` defines: `categories`, `products`, `cart_items`, `wishlists`, `wishlist_items`, `orders`, `order_items`, `shipments`, matching the data model in Section 4/the approved plan.
2. `cart_items.owner_sub` / `orders.owner_sub` store the `sub` claim of the validated Auth0 bearer token (anonymous-session sub or real user sub) — this is the mechanism that lets guest carts/orders later be reassigned to a real account on login.
3. `wishlists.user_sub` is unique and intended for real authenticated users only (enforced at the API layer in Phase 7, not by a DB constraint distinguishing anon vs. real subs).
4. RLS is enabled on every table with **no policies** — default-deny for the anon/publishable key. The Nuxt server is the only writer, using the Supabase **service-role secret key**, which bypasses RLS entirely.
5. `supabase/seed.sql` inserts 5 categories and 16 sample products with placeholder images, for catalog browsing in Phase 4.
6. `server/utils/supabase.ts` exports `useSupabase()`, a memoized server-only Supabase client typed against a hand-written `Database` type (`server/utils/database.types.ts`) covering all 8 tables.
7. `npx nuxi typecheck` and `npx eslint . --fix` run clean.

**Decisions made during this phase:**
- The Supabase key originally placed in `.env` was the `sb_publishable_...` key, not a service-role secret. Confirmed with the user: swap in the real secret key before Phase 3+ features that write to the DB will work; RLS stays default-deny rather than being designed around the publishable key.
- Live application of `schema.sql`/`seed.sql` against the hosted Supabase project was attempted via a direct `psql`/`pg` connection but the direct host (`db.<ref>.supabase.co`) is IPv6-only and unreachable from this environment. Decision: ship `schema.sql`/`seed.sql` as files; **you run them yourself** via the Supabase SQL Editor (or CLI) whenever convenient.

**Out of scope for this phase:** actually running the SQL against the live project, server API route handlers, Auth0 bearer-token validation (Phase 3).

### Phase 3 — Auth Plumbing: Standard Authentication (Anonymous Sessions deferred)
**Goal:** Wire up standard Auth0 authentication (Universal Login) end-to-end — login, logout, session-backed route protection, and bearer-token validation on `/api` routes for authenticated users. Anonymous Sessions (guest checkout) is deferred to a follow-up sub-phase; this phase covers the authenticated-user path only.

**Requirements:**
1. Use `@auth0/auth0-nuxt`'s built-in mounted routes (`/auth/login`, `/auth/logout`, `/auth/callback`, `/auth/profile`) rather than hand-rolling login/logout handlers.
2. `app/middleware/auth.ts` is a client route middleware that checks `useUser()` and redirects to `/auth/login?returnTo=<path>` when there is no session; applied via `definePageMeta({ middleware: ['auth'] })` on pages that require login.
3. `server/utils/auth.ts` exports `requireUser(event)`, which validates the `Authorization: Bearer <token>` header on `/api` routes against the tenant's JWKS (via `jose`), checking `issuer` and `audience`, and returns the decoded claims (or throws a 401). This is the mechanism that satisfies "RESTful `/api` endpoints must be secured with OAuth bearer tokens" for authenticated users; anonymous-sub support is added when Anonymous Sessions work resumes.
4. `server/api/auth/token.get.ts` reads the current session via `useAuth0(event).getSession()`/`getAccessToken()` and hands the access token to the browser, so client code can attach it as a `Bearer` header on subsequent `/api` calls (the browser session cookie alone is not treated as sufficient — the access token must be explicitly presented per request, consistent with the bearer-token architecture in Section 4).
5. `app/pages/profile.vue` is a login-protected page (via the `auth` middleware) that displays the current user's profile (`useUser()`) and round-trips through `/api/auth/token` → `/api/me` (a demo protected endpoint using `requireUser`) to prove the bearer-token path works end-to-end.
6. `AppHeader`'s login link points at `/auth/login` (not a hand-rolled `/login` route).
7. `npx nuxi typecheck` and `npx eslint . --fix` run clean.

**Decisions made during this phase:**
- Per explicit instruction, standard authentication is implemented first; Auth0 Anonymous Sessions (beta) — guest checkout carrying a real anonymous bearer token, and reassignment of anonymous `owner_sub` rows to a real `sub` on login — is deferred to a later sub-phase of Phase 3, not cancelled.
- `NUXT_AUTH0_AUDIENCE` in `.env` currently points at the tenant's **Management API** identifier (`.../api/v2/`), which was almost certainly copied from the wrong place. For `/api` bearer-token validation to mean anything for *this app's* endpoints, it should instead be the identifier of a custom API registered for this project in the Auth0 Dashboard (Applications → APIs). The code validates against whatever `audience` is configured, so switching this later is a one-line `.env` change — **flagged for the user to fix before relying on scope/audience semantics**, not blocking for now since login/callback/JWKS validation all work correctly regardless of which registered API the audience points to.
- Verified live against the real tenant (`awol-ecommerce-demo.oktademo.site`): guest request to a protected page correctly 302s through `/auth/login?returnTo=...` to Auth0's `/authorize` and renders a real Universal Login page; `/api/me` and `/api/auth/token` both correctly 401 with no bearer token present.

**Out of scope for this phase:** Anonymous Sessions (guest bearer tokens, `/anonymous/token`/`/anonymous/logout`), step-up MFA for order history, anonymous→real `sub` reassignment, and any product/cart/wishlist/order business logic.

### Phase 4 — Product Catalog Browsing
**Goal:** Let anyone (no login, no bearer token) browse the product catalog by category.

**Requirements:**
1. `GET /api/categories` and `GET /api/products` (optional `?category=<slug>` query, validated with Zod) and `GET /api/products/[slug]` are **public** — catalog data is not owner-scoped and does not require `requireUser`/bearer validation, unlike cart/wishlist/order endpoints in later phases which are scoped to a `sub`.
2. `app/pages/products/index.vue` lists all products with a category filter reflected in the route's `?category=` query string (shareable/bookmarkable filtered views); `app/pages/products/[slug].vue` shows a single product's detail, 404-ing via `createError` when the slug doesn't resolve.
3. `ProductCard`, `ProductGrid`, `CategoryFilter` components per the approved plan; a `formatPrice` util converts `price_cents` to a display string.
4. Homepage (`app/pages/index.vue`) links into `/products`.
5. `npx nuxi typecheck` and `npx eslint . --fix` run clean.

**Decisions made during this phase:**
- `server/utils/database.types.ts` was missing the `Relationships: []` field on every table that real Supabase codegen includes; without it, `postgrest-js`'s result-type inference collapsed to `never` for a single-column `.select('id')` once that value was actually dereferenced (a latent gap in the hand-written types from Phase 2, only surfaced once a query needed it). Fixed by adding `Relationships: []` to all 7 tables. One remaining case (`.select('id').single()` in the products-by-category lookup) still needed an explicit `.single<{ id: string }>()` type override — `postgrest-js`'s generic inference on a bare single-column select proved unreliable, and an explicit override was simpler than fighting it further.
- Verified against the live (still unseeded — `schema.sql`/`seed.sql` not yet applied) Supabase project: `/api/categories` and `/api/products` return `[]` cleanly, an unknown category 404s, and `/products` renders its empty state without error. Full data verification is blocked on you running the Phase 2 SQL files against the live project.

**Out of scope for this phase:** add-to-cart (Phase 5), search, pagination, sorting.

### Phase 3b — Anonymous Sessions (Guest Bearer Tokens)
**Goal:** Implement Auth0 Anonymous Sessions (beta) so guest visitors carry a real Auth0-issued bearer token, per `Anonymous_Sessions.md` (the internal spec provided directly, since public docs for this beta feature are incomplete). This is the deferred second half of Phase 3, resumed ahead of Phase 5 (cart) because cart's "zero login" requirement depends on a guest identity existing first.

**Requirements:**
1. `server/utils/auth.ts` exports two bearer-validation helpers: `requireSession(event)` — accepts both real users and anonymous-session guests (`sub` matching `anon@<uuid>`), returning `{ ...claims, isAnonymous }`; and `requireUser(event)` — rejects anonymous subs, for endpoints that require a real account (wishlist, order history).
2. `app/composables/useAnonymousSession.ts` mints/refreshes a guest session by calling `POST https://<auth0 domain>/anonymous/token` **directly from the browser** (not proxied through our server), per `Anonymous_Sessions.md`'s confirmed request shape. This is a deliberate architectural choice, not an oversight: `@auth0/auth0-nuxt`'s `/auth/login` route issues a server-side `sendRedirect` straight to Auth0's `/authorize`, which the browser follows directly — our Nitro server never touches that request. For the `auth0_anon` cookie in the spec's login-linking example to be present on that `/authorize` request, it must already exist in the browser's cookie jar for the Auth0 domain, which only happens if a prior *direct browser-to-Auth0-domain* call set it via `Set-Cookie`. Proxying the mint call through our own server would set a cookie scoped to our app's domain instead, which the browser would never attach to a request to Auth0's domain.
3. `nuxt.config.ts` exposes `runtimeConfig.public.anonymousSessions` (`domain`, `clientId`, `audience`) so the client-side composable can construct the direct request without duplicating server-only Auth0 config.
4. `NUXT_AUTH0_AUDIENCE` changed from the Management API v2 identifier (flagged as wrong in Phase 3) to `demonstration` — the tenant's actual custom API resource server. This is required both for `/api` bearer validation to mean anything for this app's own endpoints, and because Anonymous Sessions' `/anonymous/token` call needs a real application audience, not the Management API.
5. `README-auth0-setup.md` documents the remaining manual dashboard/support steps: the tenant-level entitlement blocker (see Decisions below) and the post-login Action needed for guest-to-user reassignment (`event.anonymous_session.user_id`/`.metadata` → `api.user.setAppMetadata('converted_from_anon_id', ...)`), matching the profile-linking example in `Anonymous_Sessions.md`.
6. `npx nuxi typecheck` and `npx eslint . --fix` run clean (verified — two pre-existing, unrelated errors remain: a stack-depth issue in `server/api/users/[user_id]/profile.patch.ts`'s route typing, and a missing `company` field in `ProfileEditForm.vue`'s zod schema; neither touched by this phase).

**Decisions made during this phase:**
- **Tenant not entitled, confirmed empirically:** obtained a Management API client-credentials token for this app (scope includes `update:clients`, `update:resource_servers`, `update:tenant_settings` — essentially full tenant admin scope) and attempted both `PATCH /api/v2/clients/{id}` `{"anonymous_sessions":{"active":true}}` and `PATCH /api/v2/resource-servers/{id}` `{"allow_anonymous_access":true,...}` directly. Both returned `403 {"errorCode":"not_entitled"}`. Also checked `GET /api/v2/tenants/settings` for any self-service flag — none exists. This means the earlier `403 feature_not_enabled` from `/anonymous/token` is not a config gap we can self-remediate with any amount of Management API scope; it's a subscription/entitlement flag that only Auth0 (support/account team) can flip. Documented in `README-auth0-setup.md` rather than continuing to search for a workaround.
- **Found the real custom API:** the tenant has a second resource server beyond the Management API, `Demonstration` (identifier `demonstration`), with no existing client grant for this app. This is almost certainly the intended audience for this project's own `/api` bearer validation and for Anonymous Sessions — switched `NUXT_AUTH0_AUDIENCE` to it, resolving the audience-misconfiguration flagged back in Phase 3.
- **Mint/refresh calls are unproxied by design** (see Requirement 2) — this was worked out by reading `@auth0/auth0-nuxt`'s actual `/auth/login` route source (`sendRedirect` to a URL built by `startInteractiveLogin`, which only accepts an `appState`/`returnTo`, nothing else), ruling out any server-side cookie injection into the `/authorize` redirect.
- Since the feature is not entitled on this tenant, `useAnonymousSession()` cannot be exercised end-to-end yet — `/anonymous/token` will 403. The code is written to the spec in `Anonymous_Sessions.md` and is ready to work once the entitlement lands; this is not something further engineering effort can unblock.
- The user's explicit instruction that an anonymous session should be created lazily — immediately before the first cart save, or when a wishlist is created — is implemented as the `ensureSession()` method on the composable; the actual call sites are wired in Phase 5 (cart) and Phase 7 (wishlist) respectively, once those features exist.
- **Resolved post-launch (2026-08-28):** the tenant entitlement landed, unblocking `/anonymous/token`, but two further gaps surfaced once exercised live: (1) the `demonstration` resource server's `subject_type_authorization.anonymous_user.policy` was `deny_all` — PATCHed to `require_client_grant`, backed by a new client grant (the `allow_anonymous_access` field named in `Anonymous_Sessions.md` doesn't exist on this API version; `subject_type_authorization` alone is sufficient); (2) the app's single Auth0 client (`DaNht1KDPo7vDHnNsznDDevyqALEKNWI`) was confidential (`token_endpoint_auth_method: client_secret_post`), which Auth0 correctly refuses to authenticate for the secret-less direct-browser `/anonymous/token` call this composable makes (Requirement 2) — a genuine architectural conflict with that same client's `@auth0/auth0-nuxt`-mediated login flow, which hard-requires a secret and can't be converted to public. Rather than risk the primary login flow, split into three purpose-built Auth0 Applications: the original client (untouched, login only), a new public `spa` client (`NUXT_AUTH0_ANON_CLIENT_ID`, `anonymous_sessions.active: true`, dedicated to anonymous minting), and a new M2M client (`NUXT_AUTH0_MGMT_CLIENT_ID`/`SECRET`, `update:users`-only grant, dedicated to `profile.patch.ts`'s Management API call, since that also had to move off the custom domain — see `README-auth0-setup.md`). Verified end-to-end against the live dev server: anonymous mint (no secret), `GET/POST/DELETE` on `/api/cart`(`/items`) all succeed under the anonymous `sub` with correct per-guest `owner_sub` isolation, and the real login redirect is unaffected.

**Out of scope for this phase:** the actual cart/wishlist call sites that invoke `ensureSession()` (Phase 5/7), owner_sub reassignment logic in application code (Phase 8), deploying the post-login Action via Management API (documented as a manual step instead — Actions deployment/binding is nontrivial via API and doesn't unblock anything while the tenant lacks entitlement).

### Phase 5 — Shopping Cart (Anonymous-Capable)
**Goal:** Let guests and logged-in users add products to a cart, view it, adjust quantities, and remove items — with zero login required, per the PRD's core "guest checkout" requirement. This is the first feature to actually invoke `useAnonymousSession()`'s lazy `ensureSession()`, fulfilling the second half of the Phase 3b design.

**Requirements:**
1. `server/api/cart/index.get.ts`, `cart/items.post.ts`, `cart/items/[itemId].patch.ts`, `cart/items/[itemId].delete.ts` — all guarded by `requireSession(event)` (accepts anonymous and real bearer tokens), scoped by `owner_sub`. Add-to-cart upserts: increments quantity if a row for `(owner_sub, product_id)` already exists, otherwise inserts. Update/delete 404 if the item isn't found under the caller's own `owner_sub`.
2. `app/composables/useAuthToken.ts` picks the right bearer token per caller: `/api/auth/token` for logged-in users, `useAnonymousSession().getAccessToken()` (which mints on first use) for guests.
3. `app/stores/cart.ts` — Options-API Pinia store (`state`/`getters`/`actions`, matching the existing `progress.ts` convention) wrapping `fetchCart`/`addItem`/`updateQuantity`/`removeItem`, all resolving their bearer token via `useAuthToken`.
4. `Cart/AddButton.vue`, `Cart/LineItem.vue`, `Cart/Summary.vue`, and `pages/cart.vue` — cart fetch runs in `onMounted`, not SSR/`callOnce`, because minting an anonymous session must happen as a genuine browser-originated request (see Phase 3b, Requirement 2); running it during SSR would defeat that entirely.
5. `npx nuxi typecheck` and `npx eslint . --fix` run clean (same two pre-existing, unrelated errors as Phase 3b remain untouched).

**Decisions made during this phase:**
- **`AddButton.vue` is the lazy anonymous-session trigger point** for the cart half of the Phase 3b instruction: `addItem` → `useAuthToken().getToken()` → `useAnonymousSession().getAccessToken()` → mints via `ensureSession()` if no guest session exists yet. The wishlist half remains pending until Phase 7.
- **Second, distinct postgrest-js typing bug found and fixed:** `.insert()`/`.update()` calls in the new cart endpoints collapsed to `never` for their argument type. Root cause was different from Phase 4's `Relationships: []` fix — postgrest-js's `GenericSchema` constraint requires the schema object to expose `Tables`, `Views`, *and* `Functions`; `database.types.ts`'s hand-written `public` object only had `Tables`. Fixed by adding `Views: Record<string, never>` and `Functions: Record<string, never>` as siblings of `Tables`.
- Joined/embedded selects (`cart_items` joined to `products`) use `.overrideTypes<T, { merge: false }>()` rather than the deprecated `.returns<T>()`, confirmed via `postgrest-js`'s type definitions.
- Verified against the live dev server: `GET /api/cart` and `POST /api/cart/items` correctly 401 without a bearer token; `/cart` and `/products/[slug]` render correctly. Full guest end-to-end verification (a real anonymous access token actually reaching the cart) was blocked on the Phase 3b entitlement gap at the time; resolved and re-verified post-launch — see Phase 3b.
- Fixed a leftover dead link: `products/[slug].vue`'s "Back to catalog" pointed at `/products`, a route removed in an earlier phase when its content moved to the homepage; changed to `/`.

**Out of scope for this phase:** checkout/order creation (Phase 6), wishlist (Phase 7), owner_sub reassignment on login (Phase 8).

### Phase 6 — Checkout, Orders, Confirmation
**Goal:** Let a guest (or logged-in user) turn their cart into a placed order with zero login, completing the PRD's core guest-purchase requirement end-to-end: browse → cart → checkout → confirmation, no Universal Login redirect at any point.

**Requirements:**
1. `server/api/checkout/index.post.ts` — guarded by `requireSession` (guest or real user). Reads the caller's `cart_items` joined to `products`, rejects an empty cart (400) and any line where `quantity` exceeds live `stock_qty` (400, named per product). Computes `total_cents` from current prices, inserts `orders` + `order_items` (snapshotting `unit_price_cents` at order time so later price changes don't retroactively alter past orders), inserts a `shipments` row seeded with `status: 'processing'` and a one-entry `status_history`, decrements `products.stock_qty` per line, then clears the caller's `cart_items`. Returns `{ orderId }`.
2. `server/api/orders/[id].get.ts` — also guarded by `requireSession` rather than `requireUser`: a guest must be able to view the order they just placed under their own anonymous `sub` immediately after checkout, without logging in. Scoped by both `id` and `owner_sub` (returns 404, not 403, if the order exists but isn't the caller's — avoids leaking order existence). Joins `order_items` → `products` and the order's `shipments` row into a single response shape.
3. `app/composables/useCheckout.ts` — thin wrapper resolving a bearer token via `useAuthToken` and posting to `/api/checkout`, mirroring the `useCartStore` token-resolution pattern rather than duplicating it.
4. `pages/checkout.vue` — shipping address form (`UForm`/Zod, following the `Profile/EditForm.vue` convention already in the codebase), guards against an empty cart by redirecting to `/cart` once the client-side cart fetch resolves. `pages/checkout/confirmation/[orderId].vue` — fetches the placed order and displays shipping address, shipment/tracking status, and line items.
5. `components/Checkout/OrderSummary.vue` — generic line-item + total display, reused by both the checkout form (from live cart state) and the confirmation page (from the placed order's snapshotted prices), rather than building two separate summary components.
6. Both new pages fetch their data in `onMounted`, not SSR/`callOnce` — same constraint as Phase 5's cart page: resolving a guest's bearer token requires a genuine browser-originated request, which SSR execution would bypass.
7. `npx nuxi typecheck` and `npx eslint .` run clean (same two pre-existing, unrelated errors as prior phases remain untouched; a fresh `catch (error: any)` in the checkout form was written as `catch (error)` with an `instanceof Error` narrowing instead, to keep new code lint-clean even though an older file in the codebase still uses the `any` pattern).

**Decisions made during this phase:**
- Stock validation and decrement happen only at checkout, not at add-to-cart time — a demo-appropriate simplification; concurrent-guest race conditions on `stock_qty` are accepted as out of scope.
- Shipment simulation is seeded here (`processing` + one `status_history` entry, a generated `DS-XXXXXXXX` tracking number) but the time-based `processing → shipped → delivered` progression logic is deferred to Phase 8, per the original plan.
- Verified against the live dev server: `POST /api/checkout` and `GET /api/orders/:id` correctly 401 without a bearer token; `/checkout` and `/checkout/confirmation/:orderId` render. Full guest end-to-end verification (an anonymous token actually completing a purchase) was blocked on the Phase 3b entitlement gap at the time, same as Phase 5; resolved post-launch — see Phase 3b.

**Out of scope for this phase:** wishlist (Phase 7), order history listing + step-up MFA + shipment progression + owner_sub reassignment on login (Phase 8).

### Phase 7 — Wishlist (Login Required)
**Goal:** Demonstrate the "regular login" half of Auth0's Universal Login story — unlike cart/checkout, wishlisting requires a real authenticated account (no anonymous sessions), but does not require step-up MFA (that's reserved for order history in Phase 8).

**Requirements:**
1. `server/api/wishlist/index.get.ts`, `wishlist/items.post.ts`, `wishlist/items/[itemId].delete.ts` — all guarded by `requireUser` (not `requireSession`), so an anonymous-session bearer token is rejected with 401 just like a missing token, triggering login. A user's `wishlists` row is created lazily on first add (find-or-create), not at login time. Delete is scoped to the caller's own wishlist (`wishlist_id` derived from `user_sub`, never trusted from the client), returning 404 rather than leaking whether an item ID exists under someone else's wishlist.
2. `app/stores/wishlist.ts` — Options-API Pinia store mirroring `stores/cart.ts`'s shape (`fetchWishlist`/`addItem`/`removeItem`, each resolving a bearer token via `useAuthToken`), plus a `toggle(productId)` action and a `productIds` getter (`Set<string>`) so buttons can do an O(1) "is this wishlisted" check.
3. `components/Wishlist/Button.vue` — a heart-icon toggle used on both `Product/Card.vue` and `products/[slug].vue`. If `useUser()` is empty when clicked, it redirects straight to `/auth/login?returnTo=<currentPath>` instead of attempting the API call — deliberately different from the cart's guest-friendly `AddButton`, since wishlist has no anonymous path to fall back to. A `hasFetched` flag on the store avoids every mounted button on a product grid independently re-fetching the wishlist.
4. `pages/wishlist.vue` — guarded by the existing `middleware/auth.ts` (route-level redirect to login before the page even mounts, complementing the button-level redirect for buttons rendered on public pages), lists wishlisted products with a remove action.
5. Added a "Wishlist" entry to the logged-in header dropdown in `App/Header.vue` (the guest dropdown intentionally omits it, since guests have nothing to link to yet).
6. `npx nuxi typecheck` and `npx eslint .` run clean (same two pre-existing, unrelated errors as prior phases untouched).

**Decisions made during this phase:**
- Confirmed the earlier Phase 3b note about wiring `ensureSession()` into "the wishlist call site" does not apply here: wishlist strictly requires a real login (`requireUser` rejects anonymous subs outright), so there is no anonymous session to lazily mint on this path. The guest experience for wishlist is a login redirect, not a guest-capable write — the anonymous-session story remains entirely about cart/checkout.
- Two ownership checks (`requireUser` server-side, `middleware/auth.ts` + button-level redirect client-side) are intentionally redundant: the client-side checks are UX (avoid a pointless 401 round-trip or a client render of a page the user can't use), the server check is the actual security boundary.
- Verified against the live dev server: `GET /api/wishlist`, `POST /api/wishlist/items`, and `DELETE /api/wishlist/items/:id` all correctly 401 without a bearer token; `/wishlist` 302s to `/auth/login?returnTo=/wishlist` for a guest; `/products/:slug` and `/` (with `WishlistButton` now on every product card) render correctly.

**Out of scope for this phase:** order history listing + step-up MFA + shipment progression + owner_sub reassignment on login (Phase 8), header/UI polish beyond the one menu entry (Phase 9).

### Phase 8 — Order History, Step-Up MFA, Shipment Progression, Anonymous Reassignment
**Goal:** Demonstrate Auth0 step-up authentication by gating order history behind MFA beyond basic login, complete the shipment simulation (`processing → shipped → delivered`), and close the guest-to-user loop by reassigning a guest's cart/orders to their real account on login.

**Requirements:**
1. `server/utils/auth.ts` gains `requireStepUp` (real user + completed MFA, no anonymous case — used for the order-history list, where "history" doesn't apply to a single guest session) and `requireOrderAccess` (hybrid: anonymous subs pass through unconditionally since they have no stronger identity to step up to; real users must have completed step-up MFA). MFA completion is read from a custom access-token claim, `https://aaronsemporium.com/amr` (`AMR_CLAIM`), checked via a `hasCompletedMfa` helper (`amr.includes('mfa')`). A second custom claim, `https://aaronsemporium.com/converted_from_anon_id` (`CONVERTED_FROM_ANON_ID_CLAIM`), carries the user's prior anonymous `sub` post-login.
2. `server/utils/shipmentSimulation.ts` — `computeShipmentStatus(orderCreatedAt)` derives `processing`/`shipped`/`delivered` purely from the order's age (60s/180s thresholds — deliberately fast for a live demo, not realistic shipping times); `advanceShipmentIfNeeded` applies that on read, appending a `status_history` entry and persisting only when the status actually changes. Applied lazily on every read rather than via a background job/cron, since nothing else in this app runs a scheduler.
3. `server/api/orders/index.get.ts` (new) — the order-history list, guarded by `requireStepUp`. `server/api/orders/[id].get.ts` — switched from `requireSession` to `requireOrderAccess`, preserving Phase 6's guest-can-view-their-own-just-placed-order behavior while adding the step-up requirement for logged-in users viewing order detail. Both run `advanceShipmentIfNeeded` before returning shipment data.
4. `server/api/auth/step-up.get.ts` (new, deliberately outside the `@auth0/auth0-nuxt`-reserved `/auth/*` path) — calls `useAuth0(event).startInteractiveLogin()` directly with `authorizationParams.acr_values` set to the standard OIDC MFA policy URI, since the SDK's own `/auth/login` route only forwards `appState.returnTo` and has no way to pass custom `authorizationParams` through. Includes a hand-rolled `sanitizeReturnTo` (only path-relative, non-`//` redirects) since the SDK's internal `toSafeRedirect` isn't exported from the package for reuse.
5. `server/utils/reassignOwner.ts` (`reassignAnonymousOwner`) merges a guest's `cart_items` into the real account's cart — summing quantities where both own the same product (required by the `unique(owner_sub, product_id)` constraint) and re-pointing `owner_sub` otherwise — then bulk-reassigns `orders.owner_sub` (no uniqueness constraint there, so a plain update suffices). `server/api/auth/reassign.post.ts` — `requireUser`-gated, reads `CONVERTED_FROM_ANON_ID_CLAIM` off the caller's own bearer token and invokes the reassignment; a no-op (`{ reassigned: false }`) if the claim is absent.
6. `app/plugins/reassign-owner.client.ts` — client-only, fires once per app load (guarded by a `useState` flag) when `useUser()` is truthy, resolving a fresh access token via `/api/auth/token` and posting to `/api/auth/reassign`.
7. `app/pages/account/orders/index.vue` (`UTable`-based, per the established pattern from Phase 7's wishlist page) and `app/pages/account/orders/[id].vue` — both login-gated via the existing `auth` middleware, and both catch a `stepUpRequired` error flag (surfaced via a shared `isStepUpRequired` util reading the nested `error.data.data.stepUpRequired`, matching h3's `createError({ data })` response shape) to redirect to `/api/auth/step-up?returnTo=<path>` rather than showing a raw error.
8. `App/Header.vue` gains an "Order History" entry in the logged-in dropdown, alongside Phase 7's "Wishlist" entry.
9. `README-auth0-setup.md`'s post-login Action section extended to set both custom claims on the **access token** (not just the ID token/profile) and documents that a step-up MFA challenge (`api.authentication.challengeWithAny(...)` triggered by `event.transaction.acr_values`) still needs to be added tenant-side — this session can't deploy Actions via the Management API, same treatment as every other Auth0-dashboard-only step in this project.
10. `npx nuxi typecheck` and `npx eslint .` run clean (same two pre-existing, unrelated errors as every prior phase remain untouched).

**Decisions made during this phase:**
- `requireOrderAccess` and `requireStepUp` are deliberately separate rather than one parameterized helper: `[id].get.ts` is shared by Phase 6's guest checkout-confirmation flow (which must keep working with zero login) and the new order-history detail view, so it needs the hybrid policy; the list endpoint has no guest use case at all, so it can be unconditionally strict.
- Shipment progression is computed from `orders.created_at`, not a `created_at` on `shipments` itself (the table only has `updated_at`) — the shipment is always created in the same transaction as the order, so the order's timestamp is an equivalent and already-available anchor.
- Verified against the live dev server: `GET /api/orders` and `GET /api/orders/:id` both correctly 401 without a bearer token; `/account/orders` and `/account/orders/:id` both 302 to `/auth/login` for a guest (via the existing `auth` middleware); `GET /api/auth/step-up` redirects to Auth0's `/authorize` with `acr_values` correctly appended, confirmed byte-for-byte identical in structure to `/auth/login`'s own redirect (both return the same "400" from Auth0 when followed by a bare `curl` with no real browser session — expected, and not specific to the new route). Full step-up-then-see-order-history and guest-cart-survives-login verification remain blocked on the same tenant gaps as before: the Anonymous Sessions entitlement (Phase 3b) prevents a real guest bearer token from ever existing, and the tenant-side MFA challenge Action can't be deployed by this session (Requirement 9).

**Out of scope for this phase:** deploying the Actions/MFA tenant configuration described in `README-auth0-setup.md` (dashboard-only, as with every prior Auth0 config step), any UI/responsive polish beyond what's needed for the new pages to render correctly (Phase 9).

### Phase 9 — Polish
**Goal:** A no-new-business-logic pass fixing concrete, recurring issues found by surveying the finished app: drifting hand-rolled loading/empty/error states, a header with no persistent navigation and dead CSS, missing responsive breakpoints, and an unfinished debug page.

**Requirements:**
1. New `app/components/App/StateMessage.vue` (`icon`, `title` props + default slot for optional CTA content) replaces hand-rolled loading/empty/error blocks across `pages/index.vue`, `components/Product/Grid.vue`, `components/Cart/View.vue`, `pages/checkout.vue`, `pages/checkout/confirmation/[orderId].vue`, `pages/wishlist.vue`, `pages/account/orders/index.vue`, and `pages/account/orders/[id].vue`, unifying copy/classes that had drifted six different ways.
2. Previously-swallowed fetch errors now surface: `pages/index.vue`'s `/api/categories`/`/api/products` `useFetch` calls now check their `error` refs; `Cart/View.vue`'s and `pages/wishlist.vue`'s/`pages/checkout.vue`'s initial `fetchCart()`/`fetchWishlist()` calls are wrapped in try/catch to add a `loadError` state, each rendered via `AppStateMessage`.
3. `App/Header.vue` rewritten: dead `light:*` Tailwind classes removed (not a registered variant in this project, so they were no-ops); the two hand-duplicated `noUserMenu`/`userMenu` arrays replaced with a computed `primaryNav` (Products/Cart-with-`UChip`-badge always, Wishlist/Orders only when logged in) rendered as persistent `UButton` links in `UHeader`'s `#default` slot (with active-route color-toggling, mirroring `Category/Filter.vue`'s existing pattern) and duplicated into the `#body` slot for Nuxt UI's built-in mobile drawer, plus a computed `accountMenu` (Log in when logged out; Profile/Token Inspector/Log out when logged in) driving the avatar dropdown in `#right`. The cart badge reads the existing `useCartStore().itemCount` getter reactively — no eager `fetchCart()` call from the header, preserving the deliberate lazy-anonymous-session-minting design from Phase 3b/5.
4. Responsive fixes: `pages/profile.vue` and `pages/debug.vue` changed from a rigid `grid-cols-2` to `grid-cols-1 sm:grid-cols-2` and had their pre-existing `vue/no-multiple-template-root` lint errors fixed by wrapping siblings in a single root `<div class="space-y-6">`; `Cart/LineItem.vue`'s row changed to `flex flex-wrap` with a `min-w-48` name block and a grouped quantity/price/delete `div` so it wraps as a unit instead of overflowing on narrow phones; `wishlist.vue`'s and `account/orders/index.vue`'s `UTable`s are now wrapped in `<div class="overflow-x-auto">` (confirmed `UTable` has no built-in overflow handling by reading its Nuxt UI source).
5. `pages/debug.vue` rebuilt into a real "Token Inspector" page: renamed from the copy-pasted "Profile" title, the dead `console.log` removed, and the previously-unused fetched access token is now decoded (JWT payload, base64url) and rendered in the previously-empty "Access Token" `UCard` via the same `Shiki` JSON-viewer treatment already used for the ID token card. Removed from the guest-facing dropdown (it's `middleware: ['auth']`-gated, so showing it to guests was a dead-end click).
6. `Profile/EditForm.vue`'s error toast title changed from `"ERROR!: Could not update profile"` to `"Could not update profile"`, matching the plain tone of the checkout toast.
7. `npx nuxi typecheck` and `npx eslint .` run clean aside from the same two pre-existing, unrelated errors as every prior phase (an `any` in `EditForm.vue`'s catch clause and the pre-existing `Excessive stack depth` typegen error on `profile.patch.ts`) — the two `vue/no-multiple-template-root` errors that existed on `debug.vue`/`profile.vue` before this phase are resolved.

**Decisions made during this phase:**
- `debug.vue` was kept and fixed up rather than deleted or left as-is (user decision) — it's a legitimate demo of what an access/ID token actually contains, which is directly relevant to an Auth0 reference app.
- Header nav scope went beyond the minimal recommendation (cart badge only): the user opted for full persistent top-level nav links (Products/Cart/Wishlist/Orders) in addition to the badge, so the header now carries primary navigation rather than burying every destination in the avatar dropdown.
- Toast-based mutation errors (checkout submit, profile save) were left as an intentional, separate pattern from the new `AppStateMessage`-based read errors — write errors as toasts, read errors inline — rather than unifying the two, since they serve different UX purposes (transient action feedback vs. persistent page state).
- `products/[slug].vue`'s `createError({ statusCode: 404 })` was left untouched — routing a true 404 into Nuxt's global error page is correct Nuxt behavior, not a state-handling inconsistency to fix.
- Verified against the live dev server via curl: `/` (200), `/products/:bad-slug` (404, correct), `/cart` (200), `/checkout` (200), `/wishlist`, `/profile`, `/debug`, `/account/orders` (all 302 to login for a guest, correct at the time — see Phase 10, which removes this requirement), and confirmed the rendered homepage HTML includes the new persistent "Products"/"Cart" nav links.

**Out of scope for this phase:** any new business logic, deploying the still-pending Auth0 tenant-side configuration documented in `README-auth0-setup.md` (unchanged blocker from Phases 3b/8).

### Phase 10 — Remove Login Requirement from Order History/Detail
**Goal:** Order history and order detail were the last pages requiring a real login; per explicit instruction, remove that requirement so any valid session — anonymous or real — can view its own orders, same zero-login philosophy already applied to cart/checkout. This also resolves the step-up MFA redirect loop from the prior session (Phase 8's step-up mechanism is removed outright rather than debugged further, since the login requirement it was gating is itself gone).

**Requirements:**
1. `server/api/orders/index.get.ts` and `server/api/orders/[id].get.ts` — switched from `requireStepUp`/`requireOrderAccess` to `requireSession` (accepts both anonymous and real bearer tokens, same policy as cart/checkout). The API layer still requires *a* valid bearer token (anon or real) scoped by `owner_sub` — only the login/step-up requirement is removed, not authentication entirely.
2. `server/utils/auth.ts` — `requireStepUp`, `requireOrderAccess`, the server-side `hasCompletedMfa` helper, and the now-unused `AMR_CLAIM` export are deleted (no remaining caller). `requireUser`'s doc comment updated to drop the stale "order history" reference (now wishlist-only).
3. `server/api/auth/step-up.get.ts`, `app/utils/isStepUpRequired.ts`, and `app/utils/hasCompletedMfa.ts` (all added last session to fix the step-up loop) deleted outright as dead code rather than left unused, since the login-gate they supported no longer exists.
4. `app/pages/account/orders/index.vue` and `app/pages/account/orders/[id].vue` — `definePageMeta({ middleware: ['auth'] })` removed; both now fetch via `useAuthToken()` (already resolves a real access token or a lazily-minted anonymous one) with no proactive step-up check or `stepUpRequired`-catch branch.
5. `App/Header.vue` — "Orders" moved out of the `user.value`-gated nav items into the always-visible group (alongside Products/Cart); "Wishlist" remains login-gated, since it's unaffected by this change and still has no anonymous case.
6. `README-auth0-setup.md`'s Post-login Action section trimmed back to just the anonymous-reassignment claim, with a note that any already-deployed `challengeWithAny` block (from the manual step-up fix suggested last session, never confirmed deployed) is now safe to remove tenant-side, since nothing reads the `amr` claim anymore.
7. `npx nuxi typecheck` and `npx eslint .` run clean (same two pre-existing, unrelated errors as every prior phase remain untouched).

**Decisions made during this phase:**
- The API layer still enforces `requireSession`, not an open/unauthenticated endpoint — "remove the login requirement" was interpreted as removing the *real-account* requirement, not order data being scoped to any caller's `owner_sub` at all. This mirrors cart/checkout exactly rather than introducing a third access policy.
- Rather than debug the step-up-MFA redirect loop further (diagnosed last session as the Login Action never having deployed the `challengeWithAny` trigger), the step-up mechanism was removed entirely along with the login-gate it served, per explicit instruction — `requireStepUp`/`requireOrderAccess` and all step-up-specific client/server code are deleted, not left dormant.
- Verified against the live dev server via curl: `GET /account/orders` and `GET /account/orders/:id` both return `200` for a guest with no session (previously `302` to login); `GET /api/orders` with no bearer token still correctly `401`s, confirming the endpoint still requires *a* session, just not a real login.

**Out of scope for this phase:** wishlist (still login-required, unaffected), any further Auth0 tenant-side Action changes (the trimmed Action snippet in `README-auth0-setup.md` is, per explicit instruction, documentation only — not deployed by this session).

### Phase 11 — Payment Method Mock (Checkout Payment Step)
**Goal:** Add a mocked payment-processing step to checkout, per explicit instruction: no real card-number entry anywhere in the app — instead, the shopper picks between two fake "cards on file" (an American Express and a Mastercard) immediately after leaving the cart, before the existing shipping-address step.

**Requirements:**
1. `app/types/payment.ts` — `PaymentMethod` interface (`id`, `brand: 'amex' | 'mastercard'`, `label`, `last4`, `expiry`, `holderName`). `app/utils/paymentMethods.ts` — `SAVED_PAYMENT_METHODS` (exactly two static, obviously-fake entries), `findPaymentMethod(id)`, and `PAYMENT_BRAND_ICONS` (maps each brand to its `i-simple-icons-*` icon, following the existing `i-simple-icons-github` precedent in `Header.vue`).
2. `app/stores/checkout.ts` (`useCheckoutStore`, Options-API Pinia store mirroring `stores/cart.ts`'s shape) — holds `selectedPaymentMethodId` (defaults to the first saved card, so the flow is never blocked on an empty selection), a `selectedPaymentMethod` getter, and a `selectPaymentMethod(id)` action. This is deliberately session-only, in-memory client state: the chosen card is never sent to the server and never persisted to Supabase (no `payment_method` column, no migration) — it exists purely to carry the selection across the new payment page and the existing checkout/confirmation pages.
3. `app/components/Checkout/PaymentMethodCard.vue` — a clickable card (native `<button>` wrapping a `UCard`, for correct keyboard/focus semantics) showing the brand icon, label, a masked `•••• •••• •••• {last4}` number, expiry, and holder name, ring-highlighted with a check icon when selected.
4. `app/pages/checkout/payment.vue` (new) — the payment step: same empty-cart guard and `AppStateMessage` loading/error pattern as `checkout.vue`, renders both `SAVED_PAYMENT_METHODS` as `PaymentMethodCard`s wired to the store, a "Continue to Shipping" button (`to="/checkout"`), and the existing `CheckoutOrderSummary` sidebar fed from live cart state.
5. `app/components/Cart/Summary.vue` — "Proceed to Checkout" now links to `/checkout/payment` instead of `/checkout` directly, making the payment step the first thing a shopper sees after leaving the cart.
6. `app/pages/checkout.vue` — right column gains a small "Payment Method" summary card (brand icon, label, masked last4, a "Change" link back to `/checkout/payment`) stacked above the unchanged `CheckoutOrderSummary`. The shipping-address form and its submit/`placeOrder` call are otherwise untouched — payment stays out of the `POST /api/checkout` request body.
7. `app/pages/checkout/confirmation/[orderId].vue` — a "Payment" section (styled like the existing "Shipment" section) shows `"{label} ending in {last4}"`, guarded by `v-if="checkoutStore.selectedPaymentMethod"` so a direct page reload (which loses in-memory Pinia state) just hides the section instead of erroring.
8. `npx nuxi typecheck` and `npx eslint .` run clean (same two pre-existing, unrelated errors as every prior phase).

**Decisions made during this phase:**
- The payment step comes *before* the shipping-address step, not after — per explicit instruction, since "Proceed to Checkout" should land on the payment page first.
- No backend changes at all: no new DB column, no change to `server/api/checkout/index.post.ts`'s request body, no new API route. This is intentionally a pure front-end mock, not a payment-integration feature.
- The first saved card is preselected by default rather than requiring an explicit click, so the flow can never get stuck on an empty selection — a real "no default card" state was considered and rejected as unnecessary friction for a mock.
- Verified against the live dev server: `/checkout/payment` and `/checkout` both return `200` for a guest with no bearer token, consistent with the existing zero-login checkout philosophy — this feature adds no new auth requirement. Full flow (cart → payment → shipping → confirmation, including switching cards and the "Change" link) walked manually in the browser, including a dark-mode check given the just-fixed `bg-elevated` contrast bug.

**Out of scope for this phase:** any real payment gateway integration, persisting the selected payment method to the `orders` table, adding/removing/editing saved cards (the two cards are fixed and hardcoded).

### Phase 12 — Rewards Signup Upsell on Checkout
**Goal:** Give a guest a way to create a real account mid-checkout without abandoning their order, per explicit instruction: relabel the shipping-step submit button to make clear it's a guest path, and add a second button that sends the shopper to Auth0's signup screen, returning them authenticated to the same checkout page afterward.

**Requirements:**
1. `app/pages/checkout.vue` — the shipping-form submit button's label changed from "Place Order" to "Continue as Guest" (`onSubmit`/`placeOrder` call unchanged). A second button, "Signup for Rewards," added below it, linking to `/auth/signup?returnTo=/checkout` with `external` (full page navigation, matching the existing `/auth/login` link convention in `Header.vue` rather than client-side routing into an SDK-owned path).
2. `server/routes/auth/signup.get.ts` (new) — a sibling to the `@auth0/auth0-nuxt` module's built-in `/auth/login` route, needed because that route only forwards `appState.returnTo` and has no way to pass a custom `screen_hint`. Calls `useAuth0(event).startInteractiveLogin()` directly with `authorizationParams: { screen_hint: 'signup' }`, sending the shopper to Auth0's signup screen instead of login. Placed under `server/routes/` (not `server/api/`) specifically so it resolves at `/auth/signup`, alongside the SDK's own `/auth/*` routes, rather than `/api/auth/signup`.
3. `signup.get.ts` hand-rolls a same-app-only `returnTo` sanitizer (must start with `/`, must not start with `//`) rather than reusing the SDK's internal `toSafeRedirect`, which isn't exported from the `@auth0/auth0-nuxt` package — same constraint and same approach already used for Phase 8's now-deleted `step-up.get.ts`.
4. No changes to the SDK's own `/auth/callback` route: it already resolves `appState.returnTo` back to a same-app path and redirects there once signup/login completes, so the existing callback flow lands a newly-registered, now-authenticated user straight back on `/checkout` with no additional code.
5. `npx nuxi typecheck` and `npx eslint .` run clean (same two pre-existing, unrelated errors as every prior phase).

**Decisions made during this phase:**
- The new route lives at `/auth/signup` (via `server/routes/`), not `/api/auth/signup`, so it reads as part of the same auth-route family as the SDK's `/auth/login`/`/auth/callback`/`/auth/logout` rather than as a JSON API endpoint — nothing in this app calls it via `$fetch`, only via a full-page link.
- "Continue as Guest" was chosen as the shipping-form submit label (rather than leaving "Place Order") specifically to make the guest-vs-signup choice legible at the point of decision, since both buttons now sit side by side.
- No backend or order-model changes: signing up mid-checkout doesn't (yet) trigger cart/order reassignment beyond whatever Phase 8's existing anonymous-reassignment plugin (`app/plugins/reassign-owner.client.ts`) already does on next login for any guest cart items.
- Verified against the live dev server via curl: `GET /auth/signup?returnTo=/checkout` redirects (302) to the real Auth0 `/authorize` endpoint with `screen_hint=signup` and `redirect_uri=.../auth/callback` correctly present, structurally identical to the SDK's own `/auth/login` redirect aside from the added `screen_hint`; `/checkout` itself still returns `200`.

**Out of scope for this phase:** any change to what happens after a real login/signup completes beyond the existing `returnTo` redirect and Phase 8's reassignment plugin — no new cart-merge logic, no rewards-program business logic (points, tiers, etc.) beyond the button's label.
