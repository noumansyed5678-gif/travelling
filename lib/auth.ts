import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | undefined;

/** One shared browser client. Only call this from effects and event handlers. */
export function supabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("The Supabase settings are missing. See .env.example.");
  return (client ??= createClient(url, key));
}

/** The signed-in customer's token, or undefined for a guest. */
export async function accessToken() {
  const { data } = await supabase().auth.getSession();
  return data.session?.access_token;
}

/** Calls back now and whenever someone signs in or out. Returns a function that stops it. */
export function watchSession(onChange: (session: Session | null) => void) {
  const { data } = supabase().auth.onAuthStateChange((_event, session) => onChange(session));
  return () => data.subscription.unsubscribe();
}
