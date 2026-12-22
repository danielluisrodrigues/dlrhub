import type { PixProvider } from './types';

/** Pix de teste: nada sai do servidor. O admin simula o pagamento em /api/dev/pay/<pedido>. */
export const mockPix: PixProvider = {
  async createCharge({ txid, amountCents }) {
    const valor = (amountCents / 100).toFixed(2);
    return { txid, copiaECola: `PIX-DE-TESTE|${txid}|R$${valor}`, qrImage: null };
  },
  async isPaid() {
    return false;
  },
};
