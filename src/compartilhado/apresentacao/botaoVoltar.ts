/**
 * BOTÃO "VOLTAR" DO CELULAR E TECLA ESC
 * As janelas usam estas funções para fechar com o "voltar", sem que o
 * app troque de página. Os componentes nunca falam com o app antigo direto.
 */
export { navegadorTrataEscComoVoltar, registrarJanelaAberta } from '@/ponte/appAntigo';
