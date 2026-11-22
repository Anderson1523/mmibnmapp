/**
 * Preferências do painel de acordes (por aparelho): instrumento escolhido e
 * se o painel está recolhido. Mesmas chaves do app antigo, para o React e o
 * legado (telas ainda não migradas) compartilharem a escolha.
 */
import type { Instrumento } from '../aplicacao/portas';

const CHAVE_INST = 'ibnm_ac_inst';
const CHAVE_FECHADO = 'ibnm_ac_fechado';

export function lerInstrumento(): Instrumento {
  try {
    return localStorage.getItem(CHAVE_INST) === 'piano' ? 'piano' : 'violao';
  } catch {
    return 'violao';
  }
}

export function salvarInstrumento(instrumento: Instrumento): void {
  try {
    localStorage.setItem(CHAVE_INST, instrumento);
  } catch {
    /* ignora */
  }
}

export function lerRecolhido(): boolean {
  try {
    return localStorage.getItem(CHAVE_FECHADO) === '1';
  } catch {
    return false;
  }
}

export function salvarRecolhido(recolhido: boolean): void {
  try {
    localStorage.setItem(CHAVE_FECHADO, recolhido ? '1' : '');
  } catch {
    /* ignora */
  }
}
