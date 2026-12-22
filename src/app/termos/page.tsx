import type { Metadata } from 'next';
import { ATUALIZADO_EM, EMPRESA } from '@/lib/empresa';

export const metadata: Metadata = { title: 'Termos de uso · Troca a Tela' };

export default function Termos() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-10 font-corpo leading-relaxed text-tinta">
      <a href="/p/30-dias-sem-tela" className="text-roxo">‹ Voltar</a>
      <h1 className="font-app text-3xl">Termos de uso</h1>
      <p className="text-sm opacity-60">Atualizado em {ATUALIZADO_EM}</p>

      <h2 className="mt-8 font-app text-xl">1. Quem vende</h2>
      <p>O Troca a Tela é vendido por {EMPRESA.nome}, {EMPRESA.documento}, {EMPRESA.cidade}. Contato: {EMPRESA.email}.</p>

      <h2 className="mt-8 font-app text-xl">2. O que você compra</h2>
      <p>Acesso a um aplicativo web (abre no navegador do celular, sem baixar da loja) com brincadeiras para crianças de 2 a 5 anos e os recursos descritos na página de vendas. Os kits extras, quando comprados, ficam liberados dentro do mesmo aplicativo.</p>
      <p>O pagamento é único, via Pix. Não existe assinatura nem cobrança automática.</p>

      <h2 className="mt-8 font-app text-xl">3. Acesso</h2>
      <p>O acesso é liberado no e-mail informado na compra, assim que o Pix é confirmado. Para entrar, você digita esse e-mail e recebe um código. O acesso é pessoal e da sua família: não compartilhe sua conta fora de casa.</p>
      <p>O acesso fica disponível enquanto o produto existir. Se um dia o produto for encerrado, avisaremos por e-mail com pelo menos 30 dias de antecedência.</p>

      <h2 className="mt-8 font-app text-xl">4. Garantia de 30 dias</h2>
      <p>Você tem 30 dias a partir da compra para pedir o dinheiro de volta, por qualquer motivo. Basta responder o e-mail de acesso ou escrever para {EMPRESA.email}. Devolvemos o valor inteiro pelo Pix em até 7 dias úteis e o acesso é encerrado. Isso inclui o prazo de arrependimento de 7 dias do Código de Defesa do Consumidor.</p>

      <h2 className="mt-8 font-app text-xl">5. Segurança das brincadeiras</h2>
      <p>As brincadeiras são pensadas para crianças de 2 a 5 anos e trazem avisos de segurança, mas sempre devem ser feitas com um adulto acompanhando. Use o bom senso com materiais pequenos, água, tesoura e calor, e adapte à sua criança. O conteúdo é educativo e não substitui orientação de pediatra, psicólogo ou outro profissional de saúde.</p>

      <h2 className="mt-8 font-app text-xl">6. Conteúdo</h2>
      <p>Textos, fichas e imagens do aplicativo são protegidos por direito autoral. Você pode imprimir para usar com a sua família; não pode revender nem distribuir.</p>

      <h2 className="mt-8 font-app text-xl">7. Mudanças</h2>
      <p>Podemos melhorar o aplicativo e estes termos. Mudanças importantes serão avisadas por e-mail.</p>
    </main>
  );
}
