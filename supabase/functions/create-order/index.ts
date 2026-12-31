import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!service) return json({ ok: false, error: "Order service is not configured." }, 503);

  const authHeader = req.headers.get("Authorization") || "";
  const userClient = createClient(url, anon, { global: { headers: { Authorization: authHeader } } });
  const { data: { user }, error: authError } = await userClient.auth.getUser();
  if (authError || !user) return json({ ok: false, error: "Sign in is required to place an order." }, 401);

  const body = await req.json().catch(() => null);
  if (!body || body.payment_method !== "online" || !Array.isArray(body.items) || body.items.length < 1 || body.items.length > 50)
    return json({ ok: false, error: "Invalid checkout request. Online payment is required." }, 400);

  const admin = createClient(url, service, { auth: { persistSession: false } });
  const ids = [...new Set(body.items.map((x: any) => String(x.product_id)))];
  const { data: products, error: productError } = await admin.from("products")
    .select("id,name,price,discount_price,stock,is_visible").in("id", ids);
  if (productError || !products || products.length !== ids.length) return json({ ok: false, error: "One or more products are unavailable." }, 400);

  let total = 0;
  const items = [];
  for (const requested of body.items) {
    const p = products.find((x: any) => x.id === requested.product_id);
    const qty = Number(requested.quantity);
    if (!p || !p.is_visible || !Number.isInteger(qty) || qty < 1 || qty > 99 || qty > p.stock)
      return json({ ok: false, error: "A product quantity or stock value is no longer valid." }, 409);
    const unit = Number(p.discount_price ?? p.price);
    total += unit * qty;
    items.push({ product_id: p.id, name: p.name, unit_price: unit, quantity: qty });
  }

  // Delivery fee must be calculated using verified delivery-zone settings before enabling this endpoint.
  // Payment provider order creation and webhook signature verification must be added before production use.
  return json({ ok: false, error: "Payment gateway and delivery-zone verification are not configured. No order or payment was created.", quoted_subtotal: total }, 503);
});
