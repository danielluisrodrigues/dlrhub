import { NextResponse } from 'next/server';
import { checkAndFulfillByTxid } from '@/lib/fulfill';

/**
 * A Efí chama <url cadastrada>/pix com { pix: [{ txid, ... }] }.
 * Conferimos o segredo da URL e, para cada txid, perguntamos ao banco se está pago (não confiamos no corpo).
 */
export async function handleEfiWebhook(req: Request) {
  const secret = new URL(req.url).searchParams.get('hmac');
  if (!process.env.EFI_WEBHOOK_SECRET || secret !== process.env.EFI_WEBHOOK_SECRET) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const items: { txid?: string }[] = Array.isArray(body?.pix) ? body.pix : [];
  for (const it of items) {
    if (it.txid) {
      try {
        await checkAndFulfillByTxid(it.txid);
      } catch (e) {
        console.error('[webhook efi]', it.txid, e);
      }
    }
  }
  return NextResponse.json({ ok: true });
}
