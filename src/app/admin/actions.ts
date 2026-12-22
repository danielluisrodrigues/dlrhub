'use server';
import { revalidatePath } from 'next/cache';
import { currentEmail, isAdmin, supabaseAdmin } from '@/lib/supabase/server';

async function soAdmin() {
  if (!isAdmin(await currentEmail())) throw new Error('Sem permissão');
}

/** Lança um gasto (ex.: anúncio do Meta do dia). Valor no formato "35,90". */
export async function adicionarGasto(form: FormData) {
  await soAdmin();
  const dia = String(form.get('dia') || '');
  const categoria = String(form.get('categoria') || 'anuncio');
  const descricao = String(form.get('descricao') || '').slice(0, 120) || null;
  const valor = Math.round(parseFloat(String(form.get('valor') || '0').replace(/\./g, '').replace(',', '.')) * 100);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dia) || !['anuncio', 'ferramenta', 'outro'].includes(categoria) || !(valor > 0)) return;
  await supabaseAdmin().from('gastos').insert({ dia, categoria, descricao, valor_cents: valor, origem: 'manual' });
  revalidatePath('/admin');
}

export async function apagarGasto(form: FormData) {
  await soAdmin();
  const id = String(form.get('id') || '');
  if (!/^[0-9a-f-]{36}$/.test(id)) return;
  await supabaseAdmin().from('gastos').delete().eq('id', id);
  revalidatePath('/admin');
}
