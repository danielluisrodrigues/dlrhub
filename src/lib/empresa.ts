/**
 * Dados de quem vende. A lei (Decreto 7.962/2013) pede nome e CPF/CNPJ visíveis no site.
 * PREENCHER antes de anunciar.
 */
export const EMPRESA = {
  nome: process.env.NEXT_PUBLIC_EMPRESA_NOME || '[PREENCHER: seu nome ou razão social]',
  documento: process.env.NEXT_PUBLIC_EMPRESA_DOC || '[PREENCHER: CPF ou CNPJ]',
  email: process.env.NEXT_PUBLIC_EMPRESA_EMAIL || '[PREENCHER: e-mail de suporte]',
  cidade: process.env.NEXT_PUBLIC_EMPRESA_CIDADE || '[PREENCHER: cidade/UF]',
};
/** Só o que já foi preenchido (some com os avisos "[PREENCHER…]"). */
export const preenchido = (v: string) => (v.startsWith('[') ? null : v);

export const ATUALIZADO_EM = '21 de dezembro de 2026';
