import { notFound } from 'next/navigation';
import { accessEmail, codigoEmail, pixEsquecidoEmail } from '@/lib/email';

/** Prévia dos e-mails, como chegam na caixa de entrada. Não envia nada. Não existe em produção. */
export default function PreviaEmails() {
  if (process.env.NODE_ENV === 'production') notFound();
  const site = 'https://dlrdigital.app';
  const emails = [
    { assunto: 'Seu acesso chegou', html: accessEmail({ name: 'Maria Souza', products: ['Troca a Tela', 'Rotina do Sono Tranquilo'], site, link: `${site}/entrar` }) },
    { assunto: 'Ficou faltando o Pix', html: pixEsquecidoEmail({ name: 'Maria Souza', product: 'Troca a Tela', link: `${site}/p/30-dias-sem-tela` }) },
    { assunto: 'Seu código: 482915', html: codigoEmail({ codigo: '482915', link: `${site}/entrar` }) },
  ];
  return (
    <main style={{ background: '#eef0f2', minHeight: '100vh', padding: 16, fontFamily: 'Arial, sans-serif' }}>
      {emails.map((e) => (
        <section key={e.assunto} style={{ maxWidth: 600, margin: '0 auto 24px', background: '#fff', borderRadius: 12, overflow: 'hidden', border: '1px solid #dadce0' }}>
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #e5e5e5', fontSize: 14 }}>
            <b>{e.assunto}</b><br /><span style={{ color: '#666', fontSize: 12 }}>Troca a Tela &lt;acesso@dlrdigital.app&gt;</span>
          </div>
          <iframe srcDoc={e.html} title={e.assunto} style={{ width: '100%', height: 560, border: 0 }} />
        </section>
      ))}
    </main>
  );
}
