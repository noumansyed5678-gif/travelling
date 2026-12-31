import "server-only";

/** Sends one request to Supabase as a visitor, or as the signed-in customer if given their token. */
export async function supabasePost(path: string, body: unknown, token?: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("the Supabase settings are missing. See .env.example.");
  const res = await fetch(new URL(`/rest/v1/${path}`, url), {
    method: "POST",
    headers: {
      apikey: key,
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Supabase answered ${res.status}`);
  return res;
}

/** Calls a database function that only this server may use, and returns its answer. */
export async function serverRpc(name: string, args: object, token?: string) {
  const secret = process.env.PAYMENT_DB_SECRET;
  if (!secret) throw new Error("PAYMENT_DB_SECRET is missing. See .env.example.");
  return (await supabasePost(`rpc/${name}`, { p_secret: secret, ...args }, token)).json();
}
