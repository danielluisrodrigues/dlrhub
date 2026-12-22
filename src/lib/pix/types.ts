export type PixCharge = { txid: string; copiaECola: string; qrImage: string | null };

export interface PixProvider {
  /** Cria a cobrança imediata. txid: 26 a 35 letras/números. */
  createCharge(input: { txid: string; amountCents: number; description: string; expiresInSec: number }): Promise<PixCharge>;
  /** Pergunta ao banco se a cobrança foi paga. Nunca confiar só no corpo do webhook. */
  isPaid(txid: string): Promise<boolean>;
}
