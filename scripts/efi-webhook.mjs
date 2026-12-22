// Cadastra a URL de webhook da sua chave Pix na Efí. Rode uma vez depois do deploy:
//   node --env-file=.env.local scripts/efi-webhook.mjs https://seudominio.com.br
import https from 'node:https';

const site = process.argv[2];
if (!site) { console.error('Uso: node --env-file=.env.local scripts/efi-webhook.mjs https://seudominio.com.br'); process.exit(1); }
const host = process.env.EFI_SANDBOX === 'false' ? 'pix.api.efipay.com.br' : 'pix-h.api.efipay.com.br';
const agent = new https.Agent({ pfx: Buffer.from(process.env.EFI_CERT_P12_BASE64, 'base64'), passphrase: '' });

function call(method, path, body, headers) {
  const data = body ? JSON.stringify(body) : undefined;
  return new Promise((res, rej) => {
    const r = https.request({ host, path, method, agent, headers: { 'Content-Type': 'application/json', ...headers } }, (resp) => {
      let raw = ''; resp.on('data', (c) => (raw += c)); resp.on('end', () => res({ status: resp.statusCode, body: raw }));
    });
    r.on('error', rej); if (data) r.write(data); r.end();
  });
}

const basic = Buffer.from(`${process.env.EFI_CLIENT_ID}:${process.env.EFI_CLIENT_SECRET}`).toString('base64');
const tok = await call('POST', '/oauth/token', { grant_type: 'client_credentials' }, { Authorization: `Basic ${basic}` });
const access = JSON.parse(tok.body).access_token;
const url = `${site.replace(/\/$/, '')}/api/webhooks/efi?hmac=${encodeURIComponent(process.env.EFI_WEBHOOK_SECRET)}&ignorar=`;
const r = await call('PUT', `/v2/webhook/${encodeURIComponent(process.env.EFI_PIX_KEY)}`, { webhookUrl: url }, { Authorization: `Bearer ${access}`, 'x-skip-mtls-checking': 'true' });
console.log(r.status, r.body);
