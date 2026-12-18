import type { H3Event } from 'h3'
import { createRemoteJWKSet, jwtVerify, type JWTPayload } from 'jose'

let jwks: ReturnType<typeof createRemoteJWKSet> | undefined

function getJwks(domain: string) {
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL(`https://${domain}/.well-known/jwks.json`))
  }

  return jwks
}

export interface AuthClaims extends JWTPayload {
  sub: string
}

// Set by a post-login Action (Dashboard-only, not deployed by this codebase —
// see README-auth0-setup.md) on the access token of a freshly-logged-in user,
// carrying their prior anonymous session's sub so article_reads can be
// carried over rather than reset. Absent for logins with no prior guest
// session.
export const CONVERTED_FROM_ANON_ID_CLAIM = 'https://the-signal.example.com/converted_from_anon_id'

// Set by the same post-login Action (Dashboard-only, see README-auth0-setup.md),
// carrying every anonymous-session sub this account has ever been linked to
// (accumulated in the user's app_metadata across logins) — consumed by
// /api/me/history to show reads from every past guest session, not just the
// current sub. Deliberately non-namespaced (unlike CONVERTED_FROM_ANON_ID_CLAIM
// above) to match the Action as actually deployed in this tenant.
export const GUEST_USER_IDS_CLAIM = 'guest_user_ids'

export function getGuestUserIds(claims: AuthClaims): string[] {
  const value = claims[GUEST_USER_IDS_CLAIM]
  return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : []
}

export interface SessionClaims extends AuthClaims {
  isAnonymous: boolean
}

// Validates the bearer token independently of the auth0-nuxt module's
// cookie-session mechanism — /api routes are secured by OAuth access
// tokens per the PRD, not by the browser session cookie. Anonymous-session
// access tokens are ordinary JWTs issued by the same tenant (sub: anon@<uuid>),
// so one verification path covers both real users and guests.
async function verifyBearerToken(event: H3Event): Promise<AuthClaims> {
  const header = getHeader(event, 'authorization')

  if (!header?.startsWith('Bearer ')) {
    throw createError({ statusCode: 401, statusMessage: 'Missing bearer token' })
  }

  const token = header.slice('Bearer '.length)
  const config = useRuntimeConfig()

  try {
    const { payload } = await jwtVerify(token, getJwks(config.auth0.domain), {
      issuer: `https://${config.auth0.domain}/`,
      audience: config.auth0.audience
    })

    if (typeof payload.sub !== 'string') {
      throw createError({ statusCode: 401, statusMessage: 'Invalid token' })
    }

    return payload as AuthClaims
  } catch {
    throw createError({ statusCode: 401, statusMessage: 'Invalid or expired token' })
  }
}

// Accepts both real users and Anonymous Sessions guests. Used only by the
// metered article-read endpoint and the reading-status endpoint (Phase 6) —
// everything else that needs a real account should use requireUser.
export async function requireSession(event: H3Event): Promise<SessionClaims> {
  const claims = await verifyBearerToken(event)

  return { ...claims, isAnonymous: claims.sub.startsWith('anon@') }
}

// Rejects anonymous-session subs — for endpoints that require a real account
// (bookmarks, comments, subscribe).
export async function requireUser(event: H3Event): Promise<AuthClaims> {
  const session = await requireSession(event)

  if (session.isAnonymous) {
    throw createError({ statusCode: 401, statusMessage: 'Login required' })
  }

  return session
}
