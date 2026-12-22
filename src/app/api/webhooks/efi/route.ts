import { handleEfiWebhook } from './handler';
export const runtime = 'nodejs';
// A Efí testa a URL no cadastro com um POST aqui.
export const POST = handleEfiWebhook;
