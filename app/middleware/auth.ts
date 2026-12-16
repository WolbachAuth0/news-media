export default defineNuxtRouteMiddleware((to) => {
  if (!useUser().value) {
    return navigateTo(`/auth/login?returnTo=${encodeURIComponent(to.fullPath)}`)
  }
})
