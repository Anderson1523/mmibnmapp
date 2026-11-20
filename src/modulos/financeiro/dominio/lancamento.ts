/**
 * REGRAS DE UM LANÇAMENTO (entrada ou saída de dinheiro)
 */
import type { TipoDeLancamento } from './tipos';

/** Verifica os campos; devolve a mensagem de erro, ou vazio se estiver tudo certo. */
export function validarLancamento(descricao: string, valor: number, data: string): string {
  if (!descricao.trim()) return 'Descreva o lançamento.';
  if (!(valor > 0)) return 'Informe um valor maior que zero.';
  if (!data) return 'Informe a data.';
  return '';
}

/** Pasta do app onde o comprovante é guardado. */
export function pastaDoComprovante(tipo: TipoDeLancamento): string {
  return tipo === 'entrada' ? 'financeiro/entradas' : 'financeiro/saidas';
}

/** Pasta no Google Drive do ADM onde a cópia do comprovante é guardada. */
export function pastaNoDrive(tipo: TipoDeLancamento): string {
  return tipo === 'entrada' ? 'Setor Financeiro/Entradas' : 'Setor Financeiro/Saídas';
}

export function nomeDoArquivoDoComprovante(tipo: TipoDeLancamento, agora: Date = new Date()): string {
  return `comprovante_${tipo}_${agora.getTime()}.jpg`;
}
