import { createClient } from 'npm:@supabase/supabase-js@2';
const env = (k: string) => Deno.env.get(k)!;
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const json = (b: unknown, status = 200) => Response.json(b, { status, headers: cors });
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))]
  .map(x => x.toString(16).padStart(2, '0')).join('');

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'));
  const body = await req.json();

  if (body.signature) { // aviso (webhook) de Wompi
    const values = body.signature.properties.map((p: string) => p.split('.').reduce((o: any, k) => o?.[k], body.data)).join('');
    if (await sha(values + body.timestamp + env('WOMPI_EVENTS_SECRET')) !== String(body.signature.checksum).toLowerCase())
      return json({ error: 'firma inválida' }, 401);
    const t = body.data.transaction;
    if (t?.status === 'APPROVED') {
      const { data: o } = await db.from('orders').select('total').eq('id', t.reference).single();
      if (o && o.total * 100 === t.amount_in_cents && t.currency === 'COP') {
        const { error } = await db.rpc('marcar_pagado', { pid: t.reference });
        if (error) return json({ error: error.message }, 500);
      }
    }
    return json({ ok: true });
  }

  const token = req.headers.get('Authorization')?.replace('Bearer ', '') ?? '';
  const { data: { user } } = await db.auth.getUser(token);
  if (!user) return json({ error: 'sin sesión' }, 401);
  const { data: o } = await db.from('orders').select().eq('id', body.order_id).eq('user_id', user.id).eq('estado', 'pendiente').single();
  if (!o) return json({ error: 'pedido no encontrado' }, 404);
  const cents = o.total * 100;
  const q = new URLSearchParams({
    'public-key': env('WOMPI_PUBLIC_KEY'), currency: 'COP', 'amount-in-cents': String(cents), reference: o.id,
    'signature:integrity': await sha(`${o.id}${cents}COP${env('WOMPI_INTEGRITY_SECRET')}`), 'redirect-url': body.volver
  });
  return json({ url: `https://checkout.wompi.co/p/?${q}` });
});
