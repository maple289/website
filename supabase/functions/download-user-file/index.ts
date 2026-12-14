import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

// Keep "+" and web.config segments out of IIS request paths. Do not accept a physical key,
// use a service credential, or mint a link. Storage still enforces caller RLS.
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Apikey, Content-Type, X-Client-Info",
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
  "Content-Security-Policy": "default-src 'none'; sandbox",
};
const unavailable = () => new Response("File unavailable", { status: 404, headers });
const validPath = (value: unknown): value is string =>
  typeof value === "string" && value.length < 2048 &&
  (value.includes("+") || /(?:^|\/)web\.config(?:\/|$)/i.test(value)) &&
  value.split("/").every(part => part && part !== "." && part !== ".." && !/[\\\p{Cc}]/u.test(part));

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers });
  const auth = req.headers.get("Authorization") ?? "";
  if (!/^Bearer \S+$/i.test(auth)) return unavailable();
  if (!req.body || Number(req.headers.get("Content-Length")) > 8192) return unavailable();
  try {
    // The proxy may send a chunked request without a Content-Length header.
    const reader = req.body.getReader();
    const bytes = new Uint8Array(8192);
    let size = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (size + value.length > bytes.length) { await reader.cancel(); return unavailable(); }
      bytes.set(value, size);
      size += value.length;
    }
    const { path } = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, size)));
    if (!validPath(path)) return unavailable();
    const base = Deno.env.get("SUPABASE_URL")!;
    const apikey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const client = createClient(base, apikey, {
      global: { headers: { Authorization: auth } }, auth: { persistSession: false },
    });
    const { data: { user }, error: authError } = await client.auth.getUser(auth.slice(7));
    if (authError || !user) return unavailable();
    const { data: source, error } = await client.rpc("resolve_user_file_location", { p_path: path, p_write: false });
    if (error || !source?.id || !["users", "user-files"].includes(source.bucket)) return unavailable();
    const expected = source.bucket === "users" ? path.replace("/", "/files/") : path;
    if (source.path !== expected) return unavailable();
    const key = source.path.split("/").map(encodeURIComponent).join("/");
    const response = await fetch(`${base}/storage/v1/object/authenticated/${source.bucket}/${key}`, {
      headers: { Authorization: auth, apikey }, redirect: "error", signal: req.signal,
    });
    if (response.status !== 200) {
      await response.body?.cancel();
      return unavailable();
    }
    return new Response(response.body, { headers: {
      ...headers, "Content-Type": "application/octet-stream", "Content-Disposition": "attachment",
    } });
  } catch {
    return unavailable();
  }
});
