import { createClient } from "./vendor/supabase.js";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./config.js";
// no request may hang: 15s for data, 60s for uploads
const timedFetch=(url,opts={})=>{const t=AbortSignal.timeout(String(url).includes("/storage/")?60000:15000);return fetch(url,{...opts,signal:opts.signal?AbortSignal.any([opts.signal,t]):t});};
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  global: { fetch: timedFetch },
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});
