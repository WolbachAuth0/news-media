<script setup lang="ts">
useSeoMeta({
  title: 'About — The Signal',
  description: 'How The Signal demonstrates a metered-paywall funnel built on Auth0.'
})
</script>

<template>
  <UContainer class="py-8">
    <UPageHero
      title="About The Signal"
      description="A working demo of a metered-paywall online magazine, built to showcase what Auth0 makes possible."
      :ui="{ title: 'text-info-500', description: 'text-info-500' }"
    />

    <div class="mx-auto max-w-3xl space-y-8">
      <UPageCard
        title="What this app does"
        spotlight
        spotlight-color="secondary"
      >
        <p class="text-base text-default">
          The Signal is a Wired-style online magazine covering Technology, Business, Culture, Science, and
          Security. Anyone can browse every headline and category with zero friction — no account, no login wall.
          Reading an article's full body, though, is a metered action: anonymous visitors get 2 free reads,
          logging in raises that to 5, and a one-click (mocked) "Subscribe" removes the cap entirely. Logged-in
          readers can also bookmark articles and leave comments.
        </p>
      </UPageCard>

      <UPageCard
        title="Why identity is the engine, not an afterthought"
        spotlight
        spotlight-color="secondary"
      >
        <p class="mb-3 text-base text-default">
          Most metered paywalls track reads in client-side storage — a cookie or a counter in local storage —
          which resets the moment a visitor clears their browser, switches devices, or opens a private window.
          The Signal instead gives every visitor a real, server-issued identity from the first page load, using
          Auth0's <strong>Anonymous Sessions</strong>. That guest identity is a genuine OAuth-protected subject,
          not a client-side guess, so the read count survives reloads and new tabs, and every API call —
          anonymous or authenticated — is secured the same way, with a bearer token validated on the server.
        </p>
        <p class="text-base text-default">
          When that same guest eventually signs up or logs in, their reading history carries over and counts
          toward their new, higher limit — the app upgrades their identity in place rather than starting them
          over. That continuity is the entire point of the demo: anonymous and authenticated visitors are the
          same kind of user at different points on one identity graph, not two disconnected systems bolted
          together.
        </p>
      </UPageCard>

      <UPageCard
        title="The business value of running this on Auth0"
        spotlight
        spotlight-color="secondary"
      >
        <ul class="list-disc space-y-2 pl-5 text-base text-default">
          <li>
            <strong>A graduated funnel, out of the box.</strong> Anonymous → registered → subscribed is a
            business model, not just a UI state machine. Auth0 Anonymous Sessions plus standard Universal Login
            let a publisher implement that funnel on the identity layer itself, instead of hand-rolling brittle,
            bespoke session logic that has to be re-verified every time the business rules change.
          </li>
          <li>
            <strong>No lost context at the conversion moment.</strong> Because the anonymous session is a real
            identity rather than throwaway client state, the moment a visitor decides to log in or subscribe is
            never a reset — their progress, their reads, their intent all carry forward. That removes friction
            at exactly the point where publishers most want to avoid losing someone.
          </li>
          <li>
            <strong>One platform, every stage of trust.</strong> The same Auth0 tenant issues and validates
            tokens for guests, registered readers, and subscribers alike, so engineering teams secure one
            integration surface instead of maintaining separate guest-tracking and user-auth systems that have
            to be kept in sync by hand.
          </li>
          <li>
            <strong>Faster time-to-value for growth experiments.</strong> Because the paywall thresholds,
            login prompts, and upgrade prompts all hang off identity state Auth0 already manages, product teams
            can test different limits, messaging, and conversion points without re-architecting how reads are
            tracked.
          </li>
        </ul>
      </UPageCard>

      <UPageCard
        title="This is a demo"
        spotlight
        spotlight-color="secondary"
      >
        <p class="text-base text-default">
          Articles are Lorem Ipsum, the "Subscribe" action is fully mocked (no payment processor is involved),
          and the content is not real editorial. The purpose of The Signal is to let Auth0 Solutions Engineers,
          Account Executives, and prospective customers see Anonymous Sessions and standard authentication
          working together in a realistic, end-to-end scenario.
        </p>
      </UPageCard>
    </div>
  </UContainer>
</template>
