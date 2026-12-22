import 'server-only';
import https from 'node:https';
import type { PixProvider } from './types';

// API Pix da Efí (antiga Gerencianet). Autenticação OAuth2 + certificado (mTLS).
// Doc: https://dev.efipay.com.br/docs/api-pix/
const base = () => (process.env.EFI_SANDBOX === 'false' ? 'pix.api.efipay.com.br' : 'pix-h.api.efipay.com.br');

let agent: https.Agent | null = null;
function getAgent() {
  if (!agent) {
    const b64 = process.env.EFI_CERT_P12_BASE64;
    if (!b64) throw new Error('EFI_CERT_P12_BASE64 não configurado');
    agent = new https.Agent({ pfx: Buffer.from(b64, 'base64'), passphrase: '' });
  }
  return agent;
}

function call(method: string, path: string, body?: unknown, headers: Record<string, string> = {}): Promise<any> {
  const data = body === undefined ? undefined : JSON.stringify(body);
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        host: base(),
        path,
        method,
        agent: getAgent(),
        headers: { 'Content-Type': 'application/json', ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}), ...headers },
      },
      (res) => {
        let raw = '';
        res.on('data', (c) => (raw += c));
        res.on('end', () => {
          const json = raw ? safeJson(raw) : {};
          if ((res.statusCode || 500) >= 400) reject(new Error(`Efí ${method} ${path} -> ${res.statusCode}: ${raw.slice(0, 300)}`));
          else resolve(json);
        });
      },
    );
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}
const safeJson = (s: string) => {
  try {
    return JSON.parse(s);
  } catch {
    return { raw: s };
  }
};

let token: { value: string; exp: number } | null = null;
async function auth() {
  if (token && token.exp > Date.now() + 60_000) return token.value;
  const basic = Buffer.from(`${process.env.EFI_CLIENT_ID}:${process.env.EFI_CLIENT_SECRET}`).toString('base64');
  const r = await call('POST', '/oauth/token', { grant_type: 'client_credentials' }, { Authorization: `Basic ${basic}` });
  token = { value: r.access_token, exp: Date.now() + (r.expires_in || 3600) * 1000 };
  return token.value;
}
async function api(method: string, path: string, body?: unknown) {
  return call(method, path, body, { Authorization: `Bearer ${await auth()}` });
}

export const efiPix: PixProvider = {
  async createCharge({ txid, amountCents, description, expiresInSec }) {
    const cob = await api('PUT', `/v2/cob/${txid}`, {
      calendario: { expiracao: expiresInSec },
      valor: { original: (amountCents / 100).toFixed(2) },
      chave: process.env.EFI_PIX_KEY,
      solicitacaoPagador: description.slice(0, 140),
    });
    let qrImage: string | null = null;
    let copiaECola: string = cob.pixCopiaECola;
    if (cob.loc?.id) {
      const qr = await api('GET', `/v2/loc/${cob.loc.id}/qrcode`);
      qrImage = qr.imagemQrcode ?? null;
      copiaECola = copiaECola || qr.qrcode;
    }
    return { txid, copiaECola, qrImage };
  },
  async isPaid(txid) {
    const cob = await api('GET', `/v2/cob/${txid}`);
    return cob.status === 'CONCLUIDA';
  },
};

/** Cadastra a URL do webhook na chave Pix (rodar uma vez, via scripts/efi-webhook.mjs). */
export async function registerWebhook(url: string) {
  return call('PUT', `/v2/webhook/${encodeURIComponent(process.env.EFI_PIX_KEY!)}`, { webhookUrl: url }, {
    Authorization: `Bearer ${await auth()}`,
    'x-skip-mtls-checking': 'true',
  });
}

export type PixRecebido = { endToEndId: string; txid?: string; valorCents: number; horario: string; pagador?: string };

/** Pix recebidos na chave entre duas datas (todas as páginas). Precisa do escopo "pix.read" na aplicação Efí. */
export async function listarPixRecebidos(inicio: Date, fim: Date): Promise<PixRecebido[]> {
  const todos: PixRecebido[] = [];
  for (let pagina = 0; pagina < 20; pagina++) {
    const q = new URLSearchParams({
      inicio: inicio.toISOString(),
      fim: fim.toISOString(),
      'paginacao.paginaAtual': String(pagina),
      'paginacao.itensPorPagina': '1000',
    });
    const r = await api('GET', `/v2/pix?${q}`);
    for (const p of r.pix || []) {
      todos.push({
        endToEndId: p.endToEndId,
        txid: p.txid,
        valorCents: Math.round(parseFloat(p.valor) * 100),
        horario: p.horario,
        pagador: p.pagador?.nome,
      });
    }
    const total = r.parametros?.paginacao?.quantidadeDePaginas ?? 1;
    if (pagina + 1 >= total) break;
  }
  return todos;
}

/** Saldo da conta Efí em centavos. Precisa do escopo "gn.balance.read" na aplicação Efí. */
export async function saldoEfi(): Promise<number> {
  const r = await api('GET', '/v2/gn/saldo');
  return Math.round(parseFloat(r.saldo) * 100);
}
