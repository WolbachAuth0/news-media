# Auth0 tenant setup for The Signal

This app needs two Auth0 applications and one custom API, plus one feature
flag that **cannot be self-serviced** — see "Known blocker" below before
spending time debugging a 403 from `/anonymous/token`.

## 1. Custom API (resource server)

Create an API in the Auth0 Dashboard (Applications → APIs) with an identifier
of your choosing, e.g. `https://the-signal.example.com/api`. This is the
`audience` used both for standard bearer-token validation (`NUXT_AUTH0_AUDIENCE`)
and for Anonymous Sessions access tokens (`NUXT_PUBLIC_ANONYMOUS_SESSIONS_AUDIENCE`)
— they must be the same identifier, or `requireSession`/`requireUser`'s audience
check will reject anonymous tokens minted against a different one.

## 2. Standard login application

A **Regular Web Application** (confidential client, has a client secret) —
this is the one `@auth0/auth0-nuxt` uses for `/auth/login`, `/auth/callback`,
`/auth/logout`. Maps to `NUXT_AUTH0_CLIENT_ID`/`NUXT_AUTH0_CLIENT_SECRET`.

- Allowed Callback URLs: `http://localhost:3000/auth/callback` (+ your deployed URL)
- Allowed Logout URLs: `http://localhost:3000` (+ your deployed URL)

## 3. Anonymous Sessions application (separate from #2 — do not reuse)

`POST /anonymous/token` is called **directly from the browser**, with no
client secret attached. Auth0 will refuse to authenticate a confidential
client (one with `token_endpoint_auth_method: client_secret_post`, like the
Regular Web Application above) for a secret-less request. This app's sibling
demo hit exactly this conflict and resolved it by creating a dedicated
**public** application (type `Native` or `Single Page Application`) used
*only* for minting anonymous sessions:

- No client secret (public client)
- Does not need any callback/logout URLs — it's never used for `/authorize`
- Maps to `NUXT_PUBLIC_ANONYMOUS_SESSIONS_CLIENT_ID`

Grant this client API access with `subject_type: anonymous_user` against the
custom API from step 1:

```bash
curl -X POST "https://${AUTH0_DOMAIN}/api/v2/client-grants" \
  -H "Authorization: Bearer ${MGMT_API_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "client_id": "'"${ANON_CLIENT_ID}"'",
    "audience": "'"${API_AUDIENCE}"'",
    "scope": [],
    "subject_type": "anonymous_user"
  }'
```

If the API's `subject_type_authorization` policy for `anonymous_user` is
`deny_all` (the default), also update it to `require_client_grant`:

```bash
curl -X PATCH "https://${AUTH0_DOMAIN}/api/v2/resource-servers/${API_ID}" \
  -H "Authorization: Bearer ${MGMT_API_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"subject_type_authorization": {"anonymous_user": {"policy": "require_client_grant"}}}'
```

## 4. Known blocker: tenant entitlement

Anonymous Sessions (beta) requires a **tenant-level entitlement** that is not
self-serviceable — there is no Dashboard toggle or Management API flag for
it. Attempting to enable it via `PATCH /api/v2/clients/{id}`
`{"anonymous_sessions":{"active":true}}` (or the resource-server equivalent)
returns `403 {"errorCode":"not_entitled"}` on a tenant that doesn't have it.
**Contact Auth0 Support/your account team to request it be enabled** before
`/anonymous/token` will work at all — no amount of Management API scope or
config changes on our end can unblock this.

The code in this repo (`server/utils/auth.ts`'s `requireSession`,
`app/composables/useAnonymousSession.ts`) is written to spec and ready to
work once the entitlement lands. Until then, `/anonymous/token` will 403
and the guest-read-metering flow (Phase 6) cannot be exercised end-to-end —
only the standard-login path can be verified live.

## 5. Post-login reassignment Action (Phase 10)

Once a guest later logs in, their anonymous `sub`'s `article_reads` rows
should carry over to their real account rather than resetting. The
application code for this (`server/utils/reassignOwner.ts`,
`server/api/auth/reassign.post.ts`, `app/plugins/reassign-owner.client.ts`)
is complete and reads a custom claim, `https://the-signal.example.com/converted_from_anon_id`
(`CONVERTED_FROM_ANON_ID_CLAIM` in `server/utils/auth.ts`), off the caller's
own access token — but **setting that claim requires a post-login Action
deployed in the Auth0 Dashboard**, which is not something this codebase can
do itself (Actions deployment/binding isn't a practical Management API
operation to script here).

Create a Login Flow Action with roughly this script, and bind it to the
Login flow (Actions → Flows → Login) **after** any Anonymous Sessions
linking step. It sets two independent claims from the same `anonId`: a
one-shot, namespaced `converted_from_anon_id` (consumed once by
`/api/auth/reassign` to fix up quota bookkeeping — see §2 of this section)
and a cumulative, **deliberately non-namespaced** `guest_user_ids` array
(`GUEST_USER_IDS_CLAIM` in `server/utils/auth.ts`), persisted in the user's
`app_metadata` and appended to (never overwritten) on every login that
carries a new guest session — consumed on every request by `/api/me/history`
(`getGuestUserIds` in `server/utils/auth.ts`) so a user's history spans
every guest session they've ever had, not just the most recent one:

```js
exports.onExecutePostLogin = async (event, api) => {
  const anonId = event.anonymous_session?.user_id ?? event.anonymous_session?.metadata?.anon_id
  if (!anonId) return

  // One-shot — consumed once by /api/auth/reassign to fix up quota bookkeeping.
  api.accessToken.setCustomClaim('https://the-signal.example.com/converted_from_anon_id', anonId)

  // Cumulative — every guest sub this account has ever been linked to,
  // consumed by /api/me/history on every request. Deliberately NOT
  // namespaced — must match GUEST_USER_IDS_CLAIM exactly ('guest_user_ids').
  const existing = event.user.app_metadata?.guest_user_ids ?? []
  if (!existing.includes(anonId)) {
    const guestUserIds = [...existing, anonId]
    api.user.setAppMetadata('guest_user_ids', guestUserIds)
    api.accessToken.setCustomClaim('guest_user_ids', guestUserIds)
  } else {
    api.accessToken.setCustomClaim('guest_user_ids', existing)
  }
}
```

Until this Action is deployed, `/api/auth/reassign` will always see the
`converted_from_anon_id` claim absent and correctly no-op
(`{ reassigned: false }`), and `/api/me/history` will see `guest_user_ids`
absent and fall back to matching only the current sub — both written to
spec and ready to work once the Action lands, same treatment as the
Anonymous Sessions entitlement blocker above.
