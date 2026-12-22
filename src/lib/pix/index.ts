import 'server-only';
import { efiPix } from './efi';
import { mockPix } from './mock';
import type { PixProvider } from './types';

export const pixMode = () => (process.env.PIX_PROVIDER === 'efi' ? 'efi' : 'mock');
export const pix = (): PixProvider => (pixMode() === 'efi' ? efiPix : mockPix);
