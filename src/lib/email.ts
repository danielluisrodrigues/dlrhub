import 'server-only';

/** Envia e-mail pelo Resend (https://resend.com). Sem chave, só registra no log. */
export async function sendEmail(to: string, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[email:sem-chave] para=${to} assunto="${subject}"`);
    return process.env.NODE_ENV !== 'production';
  }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    // Versão em texto junto com o HTML: e-mail só com HTML parece mais "propaganda" pro Gmail.
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, html, text: textoPuro(html), reply_to: process.env.EMAIL_REPLY_TO || undefined }),
  });
  if (!r.ok) console.error('[email] falhou', r.status, await r.text());
  return r.ok;
}

/** Tira as tags do HTML e mantém links e quebras de linha. */
function textoPuro(html: string) {
  return html
    .replace(/<span style="display:none[^>]*>.*?<\/span>/s, '')
    .replace(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g, '$2: $1')
    .replace(/<li[^>]*>/g, '- ')
    .replace(/<\/(p|li|tr|ul)>|<br\s*\/?>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#8644;/g, '')
    .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n\n').trim();
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Ícone do app (o mesmo da tela inicial do celular), servido pelo próprio site. */
const logoUrl = () => `${(process.env.NEXT_PUBLIC_SITE_URL || 'https://dlrdigital.app').replace(/\/$/, '')}/sem-tela-192.png`;

/** Moldura dos e-mails, nas cores do Troca a Tela. HTML simples com CSS inline (funciona no Gmail e no Outlook). */
function moldura(conteudo: string, previa: string) {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#2F3A2F">
<span style="display:none;max-height:0;overflow:hidden">${esc(previa)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:16px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
<tr><td style="padding:4px 4px 12px" align="left"><table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="padding-right:10px"><img src="${logoUrl()}" width="40" height="40" alt="" style="display:block;border:0;border-radius:10px"></td>
<td style="font-size:17px;font-weight:bold;color:#6C4CE0">Troca a Tela</td></tr></table></td></tr>
<tr><td style="padding:8px 4px;font-size:16px;line-height:1.55" align="left">${conteudo}</td></tr>
</table>
<p style="font-size:12px;color:#8a8f86;margin:16px 0 0">Você recebeu este e-mail porque fez um pedido com este endereço.</p>
</td></tr></table></body></html>`;
}

const botaoEmail = (href: string, texto: string) =>
  `<p style="margin:24px 0"><a href="${href}" style="display:inline-block;background:#6C4CE0;color:#ffffff;padding:14px 24px;border-radius:14px;text-decoration:none;font-weight:bold;font-size:17px">${texto}</a></p>`;

export function accessEmail(opts: { name: string | null; products: string[]; site: string; link?: string }) {
  const first = esc((opts.name || '').split(' ')[0] || 'Oi');
  const items = opts.products.map((p) => `<li style="margin:4px 0">${esc(p)}</li>`).join('');
  return moldura(
    `<p style="font-size:22px;font-weight:bold;margin:0 0 8px">${first}, seu acesso ao Troca a Tela chegou</p>
<p style="margin:0 0 8px">O pagamento foi confirmado. Já está liberado:</p>
<ul style="margin:0;padding-left:20px">${items}</ul>
${botaoEmail(opts.link ?? `${opts.site}/entrar`, 'Abrir o app')}
<p style="margin:0 0 8px"><b>Como entrar:</b> toque no botão e pronto. Se pedir login (outro celular, ou depois de alguns dias), digite este mesmo e-mail em ${esc(opts.site.replace(/^https?:\/\//, ''))}/entrar e use o código que chega aqui.</p>
<p style="margin:0 0 8px"><b>Dica:</b> depois de entrar, coloque o app na tela inicial do celular. No Android, nos 3 pontinhos do Chrome; no iPhone, em Compartilhar no Safari.</p>
<p style="margin:16px 0 0;color:#6b7267;font-size:14px">Você tem 30 dias de garantia. Se não fizer sentido pra vocês, é só responder este e-mail.</p>
<p style="margin:16px 0 0">Boas brincadeiras,<br>Troca a Tela</p>`,
    'Seu pagamento foi confirmado. Toque pra abrir o app.',
  );
}

/** Lembrete pra quem gerou o Pix e não pagou. */
export function pixEsquecidoEmail(opts: { name: string | null; product: string; link: string }) {
  const first = esc((opts.name || '').split(' ')[0] || 'Oi');
  return moldura(
    `<p style="font-size:22px;font-weight:bold;margin:0 0 8px">${first}, ficou faltando o Pix</p>
<p style="margin:0 0 8px">Você começou o pedido do <b>${esc(opts.product)}</b>, mas o Pix não chegou a ser pago. O código vale só 10 minutos, então ele já expirou.</p>
<p style="margin:0 0 8px">Se ainda quiser, é só gerar um novo:</p>
${botaoEmail(opts.link, 'Gerar um Pix novo')}
<p style="margin:16px 0 0;color:#6b7267;font-size:14px">Se você já pagou, ignore este e-mail: o acesso chega sozinho. Mandamos este lembrete uma vez só.</p>`,
    'O Pix do seu pedido expirou. Gere um novo em 1 toque.',
  );
}

/** Código de login. O código vai no assunto também: dá pra ler na notificação sem abrir o e-mail. */
export function codigoEmail(opts: { codigo: string; link: string }) {
  return moldura(
    `<p style="margin:0 0 8px">Seu código pra entrar no Troca a Tela:</p>
<p style="font-size:34px;font-weight:bold;letter-spacing:6px;margin:8px 0 16px">${esc(opts.codigo)}</p>
<p style="margin:0 0 8px">Digite ele na tela do app. Ou, se estiver no mesmo celular, toque aqui que já entra:</p>
${botaoEmail(opts.link, 'Entrar no app')}
<p style="margin:16px 0 0;color:#6b7267;font-size:14px">O código vale por 1 hora. Se não foi você que pediu, pode ignorar este e-mail.</p>`,
    `Seu código é ${opts.codigo}`,
  );
}
