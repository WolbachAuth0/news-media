// requireUser-gated — reads the CONVERTED_FROM_ANON_ID_CLAIM off the caller's
// own validated bearer token (set by a post-login Action, see
// README-auth0-setup.md) rather than trusting a client-supplied anon sub.
// A no-op if the claim is absent, e.g. a login with no prior guest session.
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)

  const anonSub = user[CONVERTED_FROM_ANON_ID_CLAIM]

  if (typeof anonSub !== 'string' || !anonSub) {
    return { reassigned: false }
  }

  await reassignAnonymousOwner(anonSub, user.sub)

  return { reassigned: true }
})
