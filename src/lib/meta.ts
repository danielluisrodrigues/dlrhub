import 'server-only';
import { createHash } from 'node:crypto';

const sha = (v: string) => createHash('sha256').update(v.trim().toLowerCase()).digest('hex');

/** Evento pela API de Conversões. event_id = id do pedido, igual ao do pixel no navegador (deduplicação). */
export async function sendCapiEvent(e: {
  name: 'Purchase' | 'InitiateCheckout';
  eventId: string;
  valueCents: number;
  email?: string | null;
  phone?: string | null;
  ip?: string | null;
  userAgent?: string | null;
  fbp?: string | null;
  fbc?: string | null;
  sourceUrl?: string | null;
  contentName?: string;
}) {
  const pixel = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const token = process.env.META_CAPI_TOKEN;
  if (!pixel || !token) return;
  const phone = e.phone?.replace(/\D/g, '');
  const user_data: Record<string, unknown> = {
    ...(e.email ? { em: [sha(e.email)] } : {}),
    ...(phone ? { ph: [sha(phone.startsWith('55') ? phone : '55' + phone)] } : {}),
    ...(e.ip ? { client_ip_address: e.ip } : {}),
    ...(e.userAgent ? { client_user_agent: e.userAgent } : {}),
    ...(e.fbp ? { fbp: e.fbp } : {}),
    ...(e.fbc ? { fbc: e.fbc } : {}),
    country: [sha('br')],
  };
  const body: Record<string, unknown> = {
    data: [
      {
        event_name: e.name,
        event_time: Math.floor(Date.now() / 1000),
        event_id: e.eventId,
        action_source: 'website',
        event_source_url: e.sourceUrl || undefined,
        user_data,
        custom_data: { currency: 'BRL', value: e.valueCents / 100, content_name: e.contentName },
      },
    ],
  };
  if (process.env.META_TEST_EVENT_CODE) body.test_event_code = process.env.META_TEST_EVENT_CODE;
  const r = await fetch(`https://graph.facebook.com/v21.0/${pixel}/events?access_token=${encodeURIComponent(token)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!r.ok) console.error('[capi] falhou', r.status, await r.text());
}
