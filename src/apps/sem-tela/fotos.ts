'use client';
/**
 * Diário de fotos do Troca a Tela. As fotos ficam só neste aparelho (IndexedDB):
 * não sobem pro servidor. Chave = "dia-idx" (ex.: "3-1") ou "esp:<id>-idx".
 */
const DB = 'troca-a-tela';
const STORE = 'fotos';

function abrir(): Promise<IDBDatabase> {
  return new Promise((ok, erro) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => erro(r.error);
  });
}

async function tx<T>(modo: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await abrir();
  return new Promise((ok, erro) => {
    const r = fn(db.transaction(STORE, modo).objectStore(STORE));
    r.onsuccess = () => ok(r.result);
    r.onerror = () => erro(r.error);
  });
}

/** Reduz a foto pra no máximo 1000px e salva como JPEG. Devolve a data URL salva. */
export async function salvarFoto(chave: string, arquivo: File): Promise<string> {
  const url = URL.createObjectURL(arquivo);
  try {
    const img = await new Promise<HTMLImageElement>((ok, erro) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = erro;
      i.src = url;
    });
    const k = Math.min(1, 1000 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * k);
    c.height = Math.round(img.height * k);
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    const dado = c.toDataURL('image/jpeg', 0.82);
    await tx('readwrite', (s) => s.put(dado, chave));
    return dado;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const apagarFoto = (chave: string) => tx('readwrite', (s) => s.delete(chave));

export async function todasAsFotos(): Promise<Record<string, string>> {
  const db = await abrir();
  return new Promise((ok, erro) => {
    const out: Record<string, string> = {};
    const r = db.transaction(STORE, 'readonly').objectStore(STORE).openCursor();
    r.onsuccess = () => {
      const cur = r.result;
      if (!cur) return ok(out);
      out[String(cur.key)] = cur.value as string;
      cur.continue();
    };
    r.onerror = () => erro(r.error);
  });
}
