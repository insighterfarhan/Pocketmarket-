import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  if (!url || !anon) return json({ ok: false, error: "Tracking service is not configured." }, 503);

  const auth = req.headers.get("Authorization") || "";
  const client = createClient(url, anon, { global: { headers: { Authorization: auth } } });
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) return json({ ok: false, error: "Please sign in to track your order." }, 401);

  const body = await req.json().catch(() => null);
  const orderNumber = String(body?.order_id || "").trim().replace(/^#?/, "#").toUpperCase();
  if (!/^#PM01-\d{6}$/.test(orderNumber)) return json({ ok: false, error: "Enter a valid order ID, for example #PM01-000001." }, 400);

  // Uses the caller's JWT and existing RLS; only the authenticated owner's row can be returned.
  const { data, error } = await client.from("orders")
    .select("order_number,status,total,created_at,shipments(courier,tracking_no,status)")
    .eq("order_number", orderNumber)
    .maybeSingle();

  if (error) return json({ ok: false, error: "Unable to retrieve order status right now." }, 500);
  if (!data) return json({ ok: false, error: "Order not found in your account." }, 404);
  return json({ ok: true, order: data });
});
