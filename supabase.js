import { CONFIG } from "./config.js";

const hasKeys = Boolean(CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY);
let client = null;
if (hasKeys) {
  // Loaded dynamically so a blocked/slow CDN can never break the whole site.
  try {
    const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
    client = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
  } catch (e) {
    console.warn("Supabase library could not be loaded; running in demo mode.", e);
  }
}
export const supabase = client;
export const isConfigured = Boolean(client);
