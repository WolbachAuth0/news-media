# Auth0 tenant setup for The Signal0

This app needs two Auth0 applications and one custom API, plus one feature
flag that **cannot be self-serviced** — see "Known blocker" below before
spending time debugging a 403 from `/anonymous/token`.

## 1. Custom API (resource server)

Create an API in the Auth0 Dashboard (Applications → APIs) with an identifier
of your choosing, e.g. `https://the-signal0.example.com/api`. This is the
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

## 5. Post-login reassignment Action (Phase 10, not yet deployed)

Once a guest later logs in, their anonymous `sub`'s activity should carry
over to their real account. This requires a post-login Action deployed in
the Auth0 Dashboard (not something this codebase can deploy itself) that
reads `event.anonymous_session.user_id`/`.metadata` and sets a custom claim
or app-metadata field the app can read after login. Documented here as a
placeholder — the actual Action script and claim name land with Phase 10.
