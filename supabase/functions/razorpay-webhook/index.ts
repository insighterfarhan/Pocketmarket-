import { createClient } from 'npm:@supabase/supabase-js@2';
import { validSignature } from '../_shared/sign.js';
Deno.serve(async req => {
  const body = await req.text();
  if (!await validSignature(body, req.headers.get('x-razorpay-signature'), Deno.env.get('RAZORPAY_WEBHOOK_SECRET'))) return new Response('bad signature', { status: 401 });
  const { event, payload } = JSON.parse(body);
  const p = payload?.payment?.entity;
  if (!p || !['payment.captured', 'payment.failed'].includes(event)) return new Response('ignored');
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const paid = event === 'payment.captured';
  let q = admin.from('payments').update({ status: paid ? 'paid' : 'failed', razorpay_payment_id: p.id, updated_at: new Date().toISOString() }).eq('razorpay_order_id', p.order_id).neq('status', 'paid');
  if (paid) q = q.eq('amount', p.amount);
  const { error } = await q;
  return new Response(error ? 'retry' : 'ok', { status: error ? 500 : 200 });
});
