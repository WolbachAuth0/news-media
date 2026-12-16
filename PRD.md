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
