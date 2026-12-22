# Hub de produtos

Um site só pra todos os produtos: cada produto tem sua página em `/p/<nome>`. Tudo é compartilhado:
- **Checkout Pix na própria página** (janela, sem sair): API Pix da Efí. Quem confirma o pagamento é o banco.
- **Área de membros** em `/entrar` → `/membros`: login com código de 6 números no e-mail, download do PDF por link que vence em 10 min.
- **Painel** em `/admin`: vendas de hoje e 7 dias, % de Pix pago, % de order bump, pedidos, produtos.
- **E-mail de acesso** pelo Resend.
- **Pixel + API de Conversões**: PageView, InitiateCheckout e Purchase, com o mesmo ID nos dois lados pra Meta não contar em dobro.

Tecnologia: Next.js 16 (Vercel) + Supabase (banco, login e arquivos).

## Como a compra funciona

1. A cliente clica em comprar, preenche nome, e-mail e WhatsApp (opcional) e marca o bump se quiser.
2. O servidor pega o preço **do banco de dados** (nunca do navegador), cria o pedido e a cobrança Pix na Efí.
3. Aparece o QR Code e o botão "Copiar código Pix". A tela pergunta a cada 5 segundos se pagou.
4. O pagamento é confirmado de dois jeitos, o que chegar primeiro: o **webhook** da Efí avisa, ou a tela pergunta e o servidor **consulta a Efí**. Nos dois casos o servidor confere o status na Efí. Comprovante não conta.
5. Pago: libera o acesso, manda o e-mail, manda a compra pra Meta. Isso acontece uma vez só, mesmo se o aviso chegar repetido.

## Configurar (uma vez)

### 1. Supabase (banco)
1. Crie conta em supabase.com → New project (região São Paulo).
2. SQL Editor → cole o conteúdo de `supabase/schema.sql` → Run.
3. Authentication → Email Templates → "Magic Link": troque o corpo para mostrar o código: `Seu código: {{ .Token }}`.
4. Storage → bucket `produtos` (já criado pelo SQL) → suba o PDF no caminho que está em `products.file_path` (ex.: `exemplo/produto.pdf`).
5. Project Settings → API: copie URL, `anon` e `service_role` para o `.env.local`.

### 2. Efí (Pix)
1. Na conta Efí: API → Aplicações → criar aplicação com escopos de **Pix** (cob, webhook).
2. Gere o **certificado** (um de homologação pra teste, outro de produção) e baixe o `.p12`.
3. Transforme o certificado em texto (PowerShell), e cole em `EFI_CERT_P12_BASE64`:
   ```powershell
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\caminho\certificado.p12")) | Set-Clipboard
   ```
4. `EFI_CLIENT_ID`, `EFI_CLIENT_SECRET`, `EFI_PIX_KEY` (sua chave Pix cadastrada na Efí), `EFI_SANDBOX=true` pra testar.
5. Depois de publicar na Vercel, cadastre o webhook:
   ```powershell
   node --env-file=.env.local scripts/efi-webhook.mjs https://seudominio.com.br
   ```

### 3. Resend (e-mail)
Conta em resend.com → adicione e confirme o domínio (registros DNS) → crie a API key → `RESEND_API_KEY` e `EMAIL_FROM`.

### 4. Meta
`NEXT_PUBLIC_META_PIXEL_ID` e `META_CAPI_TOKEN` (Gerenciador de Eventos → pixel → Configurações → API de Conversões → gerar token). Pra testar, use `META_TEST_EVENT_CODE` (aba "Eventos de teste") e apague depois.

### 5. Rodar e publicar
```powershell
copy .env.example .env.local
npm run dev
```
Abra http://localhost:3000/p/exemplo. Com `PIX_PROVIDER=mock`, aparece o botão "[teste] simular pagamento" pra testar tudo sem banco.

Publicar: suba a pasta pra Vercel (importar projeto), cadastre as mesmas variáveis do `.env.local` e aponte o domínio.

## Novo produto

1. Supabase → Table Editor → `products` → nova linha: `slug`, `name`, `price_cents` (R$ 19,90 = 1990), `file_path`. Pra order bump: `bump_product_id` (id do outro produto) e `bump_price_cents`.
2. Suba o PDF no bucket `produtos`.
3. Página própria: crie `src/products/<slug>.tsx` (copie `exemplo.tsx`) e registre em `src/products/registry.tsx`. Sem isso, a página usa o modelo genérico.

## Ainda falta
- Upsell de 1 clique depois do Pix e recuperação de Pix não pago (e-mail 30 min depois).
- Editar produtos pelo `/admin` (hoje é pelo Supabase).
- Reembolso (marcar `refunded` e tirar o acesso).
- Testar a compra de ponta a ponta com o Supabase e a Efí de homologação.
