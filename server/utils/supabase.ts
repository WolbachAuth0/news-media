import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

let client: SupabaseClient<Database> | undefined

// Server-only, service-role client — bypasses RLS entirely and is the sole
// writer in this app. Never import this from client-side code; the service
// role key must never reach the browser.
export function useSupabase() {
  if (!client) {
    const config = useRuntimeConfig()
    client = createClient<Database>(config.supabase.url, config.supabase.serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    })
  }

  return client
}
