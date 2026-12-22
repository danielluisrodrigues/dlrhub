import type { Metadata } from 'next';
import { ATUALIZADO_EM, EMPRESA } from '@/lib/empresa';

export const metadata: Metadata = { title: 'Política de privacidade · Troca a Tela' };

export default function Privacidade() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-10 font-corpo leading-relaxed text-tinta">
      <a href="/p/30-dias-sem-tela" className="text-roxo">‹ Voltar</a>
      <h1 className="font-app text-3xl">Política de privacidade</h1>
      <p className="text-sm opacity-60">Atualizado em {ATUALIZADO_EM}</p>

      <p>Esta política explica, de forma simples, quais dados o Troca a Tela usa e por quê, de acordo com a Lei Geral de Proteção de Dados (LGPD). Responsável: {EMPRESA.nome}, {EMPRESA.documento}. Contato para qualquer pedido sobre seus dados: {EMPRESA.email}.</p>

      <h2 className="mt-8 font-app text-xl">Dados que coletamos</h2>
      <ul>
        <li><b>Na compra:</b> nome e e-mail, para gerar o Pix, liberar e entregar o acesso.</li>
        <li><b>No pagamento:</b> a confirmação do Pix vem da Efí S.A., que processa o pagamento. Não recebemos dados do seu banco nem da sua conta.</li>
        <li><b>No aplicativo:</b> quais brincadeiras vocês marcaram como feitas e, se você cadastrar, o primeiro nome e a idade das crianças (até 3), para mostrar a dica certa e colocar o nome no certificado.</li>
        <li><b>Navegação e anúncios:</b> usamos o Pixel e a API de Conversões da Meta para medir se os anúncios trazem compras. Eles podem usar cookies e um código protegido (hash) do seu e-mail.</li>
      </ul>

      <h2 className="mt-8 font-app text-xl">Fotos das crianças</h2>
      <p>As fotos do diário ficam guardadas <b>só no seu celular</b>, no próprio navegador. Elas não são enviadas para nossos servidores e nós não temos acesso a elas. Se você limpar os dados do navegador ou trocar de celular, elas não vão junto.</p>

      <h2 className="mt-8 font-app text-xl">Com quem compartilhamos</h2>
      <ul>
        <li>Supabase (banco de dados e login).</li>
        <li>Efí S.A. (Pix).</li>
        <li>Resend (envio dos e-mails de acesso).</li>
        <li>Meta (medição de anúncios).</li>
        <li>Vercel (hospedagem do site).</li>
      </ul>
      <p>Não vendemos seus dados.</p>

      <h2 className="mt-8 font-app text-xl">Seus direitos</h2>
      <p>Você pode pedir para ver, corrigir ou apagar seus dados e os das crianças a qualquer momento, escrevendo para {EMPRESA.email}. Respondemos em até 15 dias.</p>

      <h2 className="mt-8 font-app text-xl">Por quanto tempo guardamos</h2>
      <p>Enquanto você tiver acesso ao produto. Dados de pedidos e pagamentos são guardados pelo prazo exigido pelas leis fiscais e de consumo.</p>
    </main>
  );
}
